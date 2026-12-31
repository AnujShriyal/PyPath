importScripts('../pyodide/pyodide.js')
const ready = loadPyodide({
  indexURL: new URL('../pyodide/', self.location.href).href,
})
const script = `
import ast, traceback, io, contextlib, json, tokenize
class Output(io.StringIO):
    def write(self, s):
        if self.tell() + len(s) > 16000:
            raise ValueError("Output limit reached. Try printing fewer lines.")
        return super().write(s)
def run(code, rule):
    out = Output()
    try:
        tree = ast.parse(code, 'main.py')
        nodes = list(ast.walk(tree))
        kind, _, name = rule.partition(':')
        valid = any(type(n).__name__ == kind for n in nodes)
        if kind == 'Call':
            valid = any(isinstance(n, ast.Call) and getattr(n.func,'id',getattr(n.func,'attr',None)) == name for n in nodes)
        if kind == 'else':
            valid = any(isinstance(n, ast.If) and n.orelse for n in nodes)
        if kind == 'comment':
            valid = any(t.type == tokenize.COMMENT for t in tokenize.generate_tokens(io.StringIO(code).readline))
        env = {'__name__':'__main__'}
        with contextlib.redirect_stdout(out), contextlib.redirect_stderr(out):
            if helpers:
                exec(compile(helpers,'helpers.py','exec'),env)
            exec(compile(tree,'main.py','exec'),env)
            if kind == 'interview':
                cases = json.loads(name)
                if not callable(env.get(target)):
                    return dict(output='',valid=False,detail=f'Define {target} with the parameters shown in the prompt.')
                def matches(actual, expected):
                    if type(expected) in (int, float):
                        return type(actual) in (int, float) and actual == expected
                    if type(expected) is list:
                        return type(actual) is list and len(actual) == len(expected) and all(matches(x,y) for x,y in zip(actual,expected))
                    return type(actual) is type(expected) and actual == expected
                for index, (args, expected) in enumerate(cases, 1):
                    call = target + '(' + ', '.join(map(repr,args)) + ')'
                    actual = env[target](*args)
                    if not matches(actual,expected):
                        return dict(output=repr(actual)[:500],valid=False,detail=f"Case {index} of {len(cases)} failed. {call} expected {expected!r}, got {repr(actual)[:200]}.")
                sample = cases[0][1]
                return dict(output=str(sample) if type(sample) is bool or (target != 'solve' and type(sample) is str) else json.dumps(sample,separators=(',',':')),valid=True)
            if kind == 'cases':
                if not callable(env.get('solve')):
                    return dict(output=out.getvalue().rstrip(),valid=False,detail='Define a function named solve with one parameter. Check the example call above.')
                valid = True
                for value, expected in json.loads(name):
                    actual = env['solve'](json.loads(json.dumps(value)))
                    if str(actual) != str(expected):
                        return dict(output=out.getvalue().rstrip(), valid=False, detail=f"For {value!r}, expected {expected} but got {actual}.")
            if kind == 'Assign':
                valid = valid and env.get(name) == 'Ada'
            if rule == 'Call:greet':
                valid = valid and callable(env.get('greet'))
            if rule == 'Mod':
                valid = valid and callable(env.get('label')) and all(env['label'](i) == ('Odd' if i%2 else 'Even') for i in range(6))
            if rule == 'Return':
                valid = valid and callable(env.get('double')) and env['double'](3) == 6
        return dict(output=out.getvalue().rstrip(), valid=valid)
    except BaseException as e:
        line = getattr(e,'lineno',None) or next((f.lineno for f in reversed(traceback.extract_tb(e.__traceback__)) if f.filename == 'main.py'),None)
        return dict(error=(f"Line {line} · " if line else "") + "".join(traceback.format_exception_only(type(e), e)))
json.dumps(run(source, rule))
`
onmessage = async ({ data }) => {
  try {
    const py = await ready
    py.globals.set('target', data.target || 'solve')
    py.globals.set('helpers',data.helpers || '')
    py.globals.set('source', data.code)
    py.globals.set('rule', data.rule || '')
    postMessage(JSON.parse(py.runPython(script)))
  } catch (err) {
    postMessage({ error: String(err) })
  }
}
