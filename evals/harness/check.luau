-- How a suite reports. Every check gets a new world.

local function report(kind: string, ...) print("@" .. kind .. "\t" .. table.concat({ ... }, "\t")) end
local function clean(text: any): string return (string.gsub(tostring(text), "[\r\n\t]+", " ")) end

-- Most checks say what must not happen, and code that does nothing would pass them. So nothing
-- passes until the basic action works at all.
local works = false
local function basics(test: () -> boolean)
	local ok, result = pcall(test)
	works = ok and result == true
	report("BASICS", if works then "pass" else "fail")
end

local function check(name: string, test: () -> (boolean, string?))
	Values.gaps = {}
	local ok, passed, note = pcall(test)
	if not ok then passed, note = false, `the check itself stopped: {clean(passed)}` end
	local gaps = {}
	for gap in Values.gaps do table.insert(gaps, gap) end
	if #gaps > 0 then report("GAP", name, table.concat(gaps, ", ")) end
	if passed and not works then passed, note = false, "not counted, because the basic action does not work" end
	report("CHECK", name, if passed then "pass" else "fail", clean(note or ""))
end

local function errorsOf(world: any): string return if #world.errors > 0 then " | script errors: " .. clean(table.concat(world.errors, " ; ")) else "" end

-- Runs in its own coroutine, so that no local variable here keeps an object alive.
local function task_isolated(fn: () -> ())
	local ok, problem = coroutine.resume(coroutine.create(fn))
	if not ok then error(problem) end
end
