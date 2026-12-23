"""Read a completed PR workflow and the matching clean local build. Emit public measurements only."""
import io, json, pathlib, re, subprocess, sys, zipfile

def run(*args):
    return subprocess.check_output(args)

def measure(archive, root, run_id):
    def log(job):
        name, = [n for n in archive.namelist() if re.fullmatch(r'\d+_'+re.escape(job)+r'\.txt',n)]
        return archive.read(name).decode()
    audit = log('audit')
    browsers = [log('test ('+name+')') for name in ('chromium','webkit')]
    def suite(text):
        total = int(re.search(r'Running (\d+) tests', text)[1])
        result = re.search(r'(\d+) passed \(([\d.]+)s\)',text)
        skip = re.search(r'(\d+) skipped',text)
        passed = int(result[1])
        skipped = int(skip[1]) if skip else 0
        if total != passed+skipped:
            raise ValueError('Review test results before publishing')
        return [passed, skipped, float(result[2])]
    cases = {m for text in browsers for m in re.findall(r'› tests/([^\n]+?\.spec\.js:\d+:\d+ › [^\n]+?) \([^()]+\)\s*$', text, re.M)}
    pages = {}
    for slug, perf, access, lcp in re.findall(r'LIGHTHOUSE (\S+) ([\d.]+) ([\d.]+) ([\d.]+)\s*s', audit):
        pages[slug] = [round(100*float(perf)),round(100*float(access)),float(lcp)]
    assert len(pages)>=5 and cases
    return dict(run=int(run_id),bytes=sum(f.stat().st_size for f in root.rglob('*') if f.is_file()),
                cases=len(cases), suites=list(map(suite,browsers)),pages=pages)

if __name__=='__main__':
    run_id=str(int(sys.argv[1]))
    api='repos/carlobeschi/website/actions/runs/'+run_id
    info=json.loads(run('gh','api',api))
    assert info['conclusion']=='success' and info['event']=='pull_request'
    assert run('git','rev-parse','HEAD^{tree}')==run('git','rev-parse',info['head_sha']+'^{tree}')
    assert not run('git','status','--porcelain')
    subprocess.run(['npm','run','build'],stdout=sys.stderr,check=True)
    archive=zipfile.ZipFile(io.BytesIO(run('gh','api',api+'/logs')))
    print(json.dumps(measure(archive,pathlib.Path('dist/website'),run_id)))
