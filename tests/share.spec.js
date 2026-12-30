const {test,expect}=require('@playwright/test')
const sharp=require('sharp')

test('a crawler gets distinct social previews without running JavaScript', {tag:'@quick'}, async ({request},info)=>{
  test.skip(info.project.name!=='desktop','HTTP checks are independent of device')
  const base='https://carlobeschi.com/'
  const images=new Set()
  for (const slug of ['index','work','talks','contacts','more','cv','machines','releases','performance','move','transformation','software-and-ai','humans-and-ai']) {
    const response=await request.get('./'+slug+'.html')
    expect(response.ok()).toBeTruthy()
    const head=(await response.text()).split(/<body\b/)[0]
    const url=base+(slug==='index'?'':slug+'.html')
    expect(head).toContain('<meta name="robots" content="noindex">')
    expect(head.match(/<meta name="description"/g)).toHaveLength(1)
    expect(head.match(/<link rel="canonical"/g)).toHaveLength(1)
    expect(head).toContain('<link rel="canonical" href="'+url+'">')
    expect(head).toContain('property="og:url" content="'+url+'"')
    for(const name of ['title','description','image','image:alt']) {
      const matches=[...head.matchAll(new RegExp('property="og:'+name+'" content="([^"]+)"','g'))]
      expect(matches).toHaveLength(1)
    }
    const image=head.match(/property="og:image" content="([^"]+)"/)[1]
    expect(image).toBe(base+'share/'+slug+'.jpg')
    const asset=await request.get('./'+image.slice(base.length))
    expect(asset.ok()).toBeTruthy()
    expect(asset.headers()['content-type']).toContain('image/jpeg')
    const data=await asset.body()
    expect(await sharp(data).metadata()).toMatchObject({width:1200,height:630,format:'jpeg'})
    images.add(require('node:crypto').createHash('sha256').update(data).digest('hex'))
  }
  expect(images.size).toBe(13)
})
