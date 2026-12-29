import io
import json
import subprocess
import tarfile

# Restore committed files into memory only. Do not overwrite the live workspace.
def git(*args):
    return subprocess.check_output(['git',*args])

ref=git('rev-parse','HEAD').strip().decode()
files=git('ls-tree','-r','--name-only',ref,'data').decode().splitlines()
assert 'data/sets.json' in files and 'data/events.json' in files
with tarfile.open(fileobj=io.BytesIO(git('archive',ref,'data'))) as archive:
    for path in files:
        data=archive.extractfile(path).read()
        assert data==git('show',ref+':'+path),path
        if path.endswith('.json'):
            json.loads(data.decode('utf-8-sig'))
print('Archive verified',ref[:7],len(files))
