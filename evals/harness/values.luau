-- Stand-ins for Roblox's value types. Plain Luau. Joined with the other harness files by harness.mjs.

local Values = {}

-- Called when a script uses something real that this harness does not imitate.
Values.gaps = {} :: { [string]: boolean }
function Values.gap(what: string): any
	Values.gaps[what] = true
	error("HARNESS_GAP: " .. what, 3)
end

local function class(name: string)
	local mt = { __type = name, methods = {}, getters = {} }
	mt.__index = function(self, key)
		local getter = mt.getters[key]
		if getter then
			return getter(self)
		end
		local method = mt.methods[key]
		if method then
			return method
		end
		return Values.gap(`{name}.{tostring(key)}`)
	end
	mt.__newindex = function(_, key)
		error(`{tostring(key)} cannot be assigned to`, 2)
	end
	return mt
end
Values.class = class

-- Vector3 -------------------------------------------------------------------------------------

local V3 = class("Vector3")
local function v3(x: number?, y: number?, z: number?): any
	return setmetatable({ X = x or 0, Y = y or 0, Z = z or 0 }, V3) :: any
end
Values.v3 = v3
V3.__add = function(a, b) return v3(a.X + b.X, a.Y + b.Y, a.Z + b.Z) end
V3.__sub = function(a, b) return v3(a.X - b.X, a.Y - b.Y, a.Z - b.Z) end
V3.__unm = function(a) return v3(-a.X, -a.Y, -a.Z) end
V3.__mul = function(a, b)
	if type(a) == "number" then return v3(a * b.X, a * b.Y, a * b.Z) end
	if type(b) == "number" then return v3(a.X * b, a.Y * b, a.Z * b) end
	return v3(a.X * b.X, a.Y * b.Y, a.Z * b.Z)
end
V3.__div = function(a, b)
	if type(a) == "number" then return v3(a / b.X, a / b.Y, a / b.Z) end
	if type(b) == "number" then return v3(a.X / b, a.Y / b, a.Z / b) end
	return v3(a.X / b.X, a.Y / b.Y, a.Z / b.Z)
end
V3.__eq = function(a, b) return a.X == b.X and a.Y == b.Y and a.Z == b.Z end
V3.__tostring = function(a) return `{a.X}, {a.Y}, {a.Z}` end
V3.getters.Magnitude = function(a) return math.sqrt(a.X * a.X + a.Y * a.Y + a.Z * a.Z) end
V3.getters.Unit = function(a)
	local m = a.Magnitude
	return v3(a.X / m, a.Y / m, a.Z / m)
end
V3.getters.x = function(a) return a.X end
V3.getters.y = function(a) return a.Y end
V3.getters.z = function(a) return a.Z end
V3.getters.magnitude = V3.getters.Magnitude
V3.getters.unit = V3.getters.Unit
function V3.methods.Dot(a, b) return a.X * b.X + a.Y * b.Y + a.Z * b.Z end
function V3.methods.Cross(a, b)
	return v3(a.Y * b.Z - a.Z * b.Y, a.Z * b.X - a.X * b.Z, a.X * b.Y - a.Y * b.X)
end
function V3.methods.Lerp(a, b, t) return a + (b - a) * t end
function V3.methods.FuzzyEq(a, b, e) return (a - b).Magnitude <= (e or 1e-5) end
function V3.methods.Abs(a) return v3(math.abs(a.X), math.abs(a.Y), math.abs(a.Z)) end
function V3.methods.Floor(a) return v3(math.floor(a.X), math.floor(a.Y), math.floor(a.Z)) end
function V3.methods.Ceil(a) return v3(math.ceil(a.X), math.ceil(a.Y), math.ceil(a.Z)) end
function V3.methods.Sign(a) return v3(math.sign(a.X), math.sign(a.Y), math.sign(a.Z)) end
function V3.methods.Max(a, b) return v3(math.max(a.X, b.X), math.max(a.Y, b.Y), math.max(a.Z, b.Z)) end
function V3.methods.Min(a, b) return v3(math.min(a.X, b.X), math.min(a.Y, b.Y), math.min(a.Z, b.Z)) end
function V3.methods.Angle(a, b) return math.acos(math.clamp(a.Unit:Dot(b.Unit), -1, 1)) end

Values.Vector3 = {
	new = v3,
	zero = v3(0, 0, 0),
	one = v3(1, 1, 1),
	xAxis = v3(1, 0, 0),
	yAxis = v3(0, 1, 0),
	zAxis = v3(0, 0, 1),
	fromNormalId = function(id)
		local map = { Right = v3(1), Left = v3(-1), Top = v3(0, 1), Bottom = v3(0, -1), Back = v3(0, 0, 1), Front = v3(0, 0, -1) }
		return map[id.Name]
	end,
}

-- Vector2, UDim, UDim2 --------------------------------------------------------------------------

local V2 = class("Vector2")
local function v2(x: number?, y: number?): any return setmetatable({ X = x or 0, Y = y or 0 }, V2) end
Values.v2 = v2
V2.__add = function(a, b) return v2(a.X + b.X, a.Y + b.Y) end
V2.__sub = function(a, b) return v2(a.X - b.X, a.Y - b.Y) end
V2.__unm = function(a) return v2(-a.X, -a.Y) end
V2.__mul = function(a, b)
	if type(a) == "number" then return v2(a * b.X, a * b.Y) end
	if type(b) == "number" then return v2(a.X * b, a.Y * b) end
	return v2(a.X * b.X, a.Y * b.Y)
end
V2.__div = function(a, b)
	if type(b) == "number" then return v2(a.X / b, a.Y / b) end
	return v2(a.X / b.X, a.Y / b.Y)
end
V2.__eq = function(a, b) return a.X == b.X and a.Y == b.Y end
V2.getters.Magnitude = function(a) return math.sqrt(a.X * a.X + a.Y * a.Y) end
V2.getters.Unit = function(a) return a / a.Magnitude end
function V2.methods.Dot(a, b) return a.X * b.X + a.Y * b.Y end
function V2.methods.Lerp(a, b, t) return a + (b - a) * t end
Values.Vector2 = { new = v2, zero = v2(), one = v2(1, 1), xAxis = v2(1, 0), yAxis = v2(0, 1) }

local UD = class("UDim")
local function udim(s, o): any return setmetatable({ Scale = s or 0, Offset = o or 0 }, UD) end
UD.__add = function(a, b) return udim(a.Scale + b.Scale, a.Offset + b.Offset) end
UD.__sub = function(a, b) return udim(a.Scale - b.Scale, a.Offset - b.Offset) end
UD.__eq = function(a, b) return a.Scale == b.Scale and a.Offset == b.Offset end
Values.UDim = { new = udim }

local UD2 = class("UDim2")
local function udim2(a: any, b: any, c: any, d: any): any
	local x, y
	if type(a) == "table" then
		x, y = a, b
	else
		x, y = udim(a, b), udim(c, d)
	end
	return setmetatable({ X = x, Y = y }, UD2)
end
UD2.getters.Width = function(a) return a.X end
UD2.getters.Height = function(a) return a.Y end
UD2.__add = function(a, b) return udim2(a.X + b.X, a.Y + b.Y) end
UD2.__sub = function(a, b) return udim2(a.X - b.X, a.Y - b.Y) end
UD2.__eq = function(a, b) return a.X == b.X and a.Y == b.Y end
function UD2.methods.Lerp(a, b, t)
	local function mix(p, q) return p + (q - p) * t end
	return udim2(mix(a.X.Scale, b.X.Scale), mix(a.X.Offset, b.X.Offset), mix(a.Y.Scale, b.Y.Scale), mix(a.Y.Offset, b.Y.Offset))
end
Values.UDim2 = {
	new = udim2,
	fromScale = function(x, y) return udim2(x, 0, y, 0) end,
	fromOffset = function(x, y) return udim2(0, x, 0, y) end,
}

-- CFrame ------------------------------------------------------------------------------------------

local CF = class("CFrame")
-- Rows of the rotation matrix: right, up and back are its columns.
local function cf(p, r): any return setmetatable({ Position = p, m = r }, CF) end
local IDENTITY = { 1, 0, 0, 0, 1, 0, 0, 0, 1 }
local function rotate(m, v) 
	return v3(m[1] * v.X + m[2] * v.Y + m[3] * v.Z, m[4] * v.X + m[5] * v.Y + m[6] * v.Z, m[7] * v.X + m[8] * v.Y + m[9] * v.Z)
end
local function transpose(m) return { m[1], m[4], m[7], m[2], m[5], m[8], m[3], m[6], m[9] } end
local function multiply(a, b)
	local out = table.create(9, 0)
	for row = 0, 2 do
		for col = 1, 3 do
			out[row * 3 + col] = a[row * 3 + 1] * b[col] + a[row * 3 + 2] * b[3 + col] + a[row * 3 + 3] * b[6 + col]
		end
	end
	return out
end
local function fromColumns(p, x, y, z) return cf(p, { x.X, y.X, z.X, x.Y, y.Y, z.Y, x.Z, y.Z, z.Z }) end
local function axisAngle(axis, angle)
	if axis.Magnitude == 0 then return cf(v3(), IDENTITY) end
	local u = axis.Unit
	local c, s = math.cos(angle), math.sin(angle)
	local t = 1 - c
	local x, y, z = u.X, u.Y, u.Z
	return cf(v3(), {
		t * x * x + c, t * x * y - s * z, t * x * z + s * y,
		t * x * y + s * z, t * y * y + c, t * y * z - s * x,
		t * x * z - s * y, t * y * z + s * x, t * z * z + c,
	})
end
local function lookAlong(at, direction, up)
	local back = -direction.Unit
	local right = (up or v3(0, 1, 0)):Cross(back)
	if right.Magnitude < 1e-6 then right = v3(1, 0, 0):Cross(back):Cross(back) * -1 end
	if right.Magnitude < 1e-6 then right = v3(1, 0, 0) end
	right = right.Unit
	return fromColumns(at, right, back:Cross(right), back)
end
local X, Y, Z = v3(1), v3(0, 1), v3(0, 0, 1)
local function anglesXYZ(x, y, z) return axisAngle(X, x or 0) * axisAngle(Y, y or 0) * axisAngle(Z, z or 0) end
local function anglesYXZ(x, y, z) return axisAngle(Y, y or 0) * axisAngle(X, x or 0) * axisAngle(Z, z or 0) end
CF.__mul = function(a, b)
	if getmetatable(b) == V3 then return rotate(a.m, b) + a.Position end
	return cf(rotate(a.m, b.Position) + a.Position, multiply(a.m, b.m))
end
CF.__add = function(a, v) return cf(a.Position + v, a.m) end
CF.__sub = function(a, v) return cf(a.Position - v, a.m) end
CF.__eq = function(a, b)
	if a.Position ~= b.Position then return false end
	for i = 1, 9 do
		if a.m[i] ~= b.m[i] then return false end
	end
	return true
end
local function column(i) return function(a) return v3(a.m[i], a.m[i + 3], a.m[i + 6]) end end
CF.getters.X = function(a) return a.Position.X end
CF.getters.Y = function(a) return a.Position.Y end
CF.getters.Z = function(a) return a.Position.Z end
CF.getters.p = function(a) return a.Position end
CF.getters.Rotation = function(a) return cf(v3(), a.m) end
CF.getters.RightVector, CF.getters.XVector = column(1), column(1)
CF.getters.UpVector, CF.getters.YVector = column(2), column(2)
CF.getters.ZVector = column(3)
CF.getters.LookVector = function(a) return -a.ZVector end
CF.getters.lookVector = CF.getters.LookVector
local function angleBetween(a, b)
	local r = multiply(transpose(a.m), b.m)
	return math.acos(math.clamp((r[1] + r[5] + r[9] - 1) / 2, -1, 1))
end
Values.angleBetween = angleBetween
function CF.methods.Inverse(a)
	local t = transpose(a.m)
	return cf(-rotate(t, a.Position), t)
end
function CF.methods.ToWorldSpace(a, b) return a * b end
function CF.methods.ToObjectSpace(a, b) return a:Inverse() * b end
function CF.methods.PointToWorldSpace(a, v) return a * v end
function CF.methods.PointToObjectSpace(a, v) return a:Inverse() * v end
function CF.methods.VectorToWorldSpace(a, v) return rotate(a.m, v) end
function CF.methods.VectorToObjectSpace(a, v) return rotate(transpose(a.m), v) end
function CF.methods.ToAxisAngle(a)
	local m = a.m
	local angle = angleBetween(cf(v3(), IDENTITY), a)
	local axis = v3(m[8] - m[6], m[3] - m[7], m[4] - m[2])
	return if axis.Magnitude < 1e-9 then v3(1) else axis.Unit, angle
end
function CF.methods.Lerp(a, b, t)
	local axis, angle = (a:Inverse() * b).Rotation:ToAxisAngle()
	local turned = a.Rotation * axisAngle(axis, angle * t)
	return turned + a.Position:Lerp(b.Position, t)
end
function CF.methods.ToEulerAnglesXYZ(a)
	local m = a.m
	return math.atan2(-m[6], m[9]), math.asin(math.clamp(m[3], -1, 1)), math.atan2(-m[2], m[1])
end
function CF.methods.ToEulerAnglesYXZ(a)
	local m = a.m
	return math.asin(math.clamp(-m[6], -1, 1)), math.atan2(m[3], m[9]), math.atan2(m[4], m[5])
end
CF.methods.ToOrientation = CF.methods.ToEulerAnglesYXZ
function CF.methods.GetComponents(a) return a.X, a.Y, a.Z, table.unpack(a.m) end
CF.methods.components = CF.methods.GetComponents
function CF.methods.Orthonormalize(a) return a end
function CF.methods.FuzzyEq(a, b, e)
	return a.Position:FuzzyEq(b.Position, e) and angleBetween(a, b) <= (e or 1e-5)
end
Values.CFrame = {
	identity = cf(v3(), IDENTITY),
	new = function(...)
		local args = { ... }
		local n = select("#", ...)
		if n == 0 then return cf(v3(), IDENTITY) end
		if n == 1 then return cf(args[1], IDENTITY) end
		if n == 2 then return lookAlong(args[1], args[2] - args[1]) end
		if n == 3 then return cf(v3(args[1], args[2], args[3]), IDENTITY) end
		if n == 7 then
			local x, y, z, w = args[4], args[5], args[6], args[7]
			return cf(v3(args[1], args[2], args[3]), {
				1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w),
				2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w),
				2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y),
			})
		end
		if n == 12 then return cf(v3(args[1], args[2], args[3]), { table.unpack(args, 4, 12) }) end
		error("Invalid number of arguments to CFrame.new")
	end,
	lookAt = function(at, target, up) return lookAlong(at, target - at, up) end,
	lookAlong = lookAlong,
	fromRotationBetweenVectors = function(a, b)
		local axis = a:Cross(b)
		if axis.Magnitude < 1e-9 then axis = if math.abs(a.Unit.X) < 0.9 then a:Cross(v3(1)) else a:Cross(v3(0, 1)) end
		return axisAngle(axis, a:Angle(b))
	end,
	Angles = anglesXYZ,
	fromEulerAnglesXYZ = anglesXYZ,
	fromEulerAnglesYXZ = anglesYXZ,
	fromOrientation = anglesYXZ,
	fromAxisAngle = axisAngle,
	fromMatrix = function(p, x, y, z) return fromColumns(p, x, y, z or x:Cross(y).Unit) end,
}

-- Color3 ------------------------------------------------------------------------------------------

local C3 = class("Color3")
local function c3(r, g, b): any return setmetatable({ R = r or 0, G = g or 0, B = b or 0 }, C3) end
Values.c3 = c3
C3.__eq = function(a, b) return a.R == b.R and a.G == b.G and a.B == b.B end
function C3.methods.Lerp(a, b, t) return c3(a.R + (b.R - a.R) * t, a.G + (b.G - a.G) * t, a.B + (b.B - a.B) * t) end
function C3.methods.ToHex(a) return string.format("%02x%02x%02x", a.R * 255, a.G * 255, a.B * 255) end
function C3.methods.ToHSV(a)
	local max, min = math.max(a.R, a.G, a.B), math.min(a.R, a.G, a.B)
	local d = max - min
	local h = 0
	if d > 0 then
		if max == a.R then h = ((a.G - a.B) / d) % 6 elseif max == a.G then h = (a.B - a.R) / d + 2 else h = (a.R - a.G) / d + 4 end
	end
	return h / 6, if max == 0 then 0 else d / max, max
end
Values.Color3 = {
	new = c3,
	fromRGB = function(r, g, b) return c3((r or 0) / 255, (g or 0) / 255, (b or 0) / 255) end,
	fromHex = function(hex)
		local r, g, b = string.match(hex, "^#?(%x%x)(%x%x)(%x%x)$")
		return c3(tonumber(r, 16) :: number / 255, tonumber(g, 16) :: number / 255, tonumber(b, 16) :: number / 255)
	end,
	fromHSV = function(h, s, v)
		local function f(n)
			local k = (n + h * 6) % 6
			return v - v * s * math.max(0, math.min(k, 4 - k, 1))
		end
		return c3(f(5), f(3), f(1))
	end,
}

-- Ranges and sequences ----------------------------------------------------------------------------

local NR = class("NumberRange")
Values.NumberRange = { new = function(a, b) return setmetatable({ Min = a, Max = b or a }, NR) end }
local NSK = class("NumberSequenceKeypoint")
local CSK = class("ColorSequenceKeypoint")
local NS, CS = class("NumberSequence"), class("ColorSequence")
Values.NumberSequenceKeypoint = { new = function(t, v, e) return setmetatable({ Time = t, Value = v, Envelope = e or 0 }, NSK) end }
Values.ColorSequenceKeypoint = { new = function(t, v) return setmetatable({ Time = t, Value = v }, CSK) end }
local function sequence(mt, makePoint, isPoint)
	return { new = function(a, b)
		local points
		if type(a) == "table" and getmetatable(a) == nil then
			points = a
			for _, point in points do assert(getmetatable(point) == isPoint, "Invalid keypoint") end
			assert(#points >= 2 and points[1].Time == 0 and points[#points].Time == 1, "Sequence must start at 0 and end at 1")
		else
			points = { makePoint(0, a), makePoint(1, if b == nil then a else b) }
		end
		return setmetatable({ Keypoints = points }, mt)
	end }
end
Values.NumberSequence = sequence(NS, Values.NumberSequenceKeypoint.new, NSK)
Values.ColorSequence = sequence(CS, Values.ColorSequenceKeypoint.new, CSK)

-- Enums. Any name works here, because the type check catches wrong ones. ---------------------------

local ENUM_VALUES = {
	RenderPriority = { First = 0, Input = 100, Camera = 200, Character = 300, Last = 2000 },
}
local EI = class("EnumItem")
EI.__tostring = function(a) return `Enum.{a.EnumType.name}.{a.Name}` end
function EI.methods.IsA(a, name) return a.EnumType.name == name end
local enums = {}
Values.Enum = setmetatable({}, { __type = "Enums", __index = function(_, enumName)
	local enum = enums[enumName]
	if not enum then
		local items = {}
		enum = setmetatable({ name = enumName }, { __type = "Enum", __index = function(self, itemName)
			if itemName == "GetEnumItems" then Values.gap("Enum:GetEnumItems") end
			local item = items[itemName]
			if not item then
				local value = ENUM_VALUES[enumName] and ENUM_VALUES[enumName][itemName] or 0
				item = setmetatable({ Name = itemName, Value = value, EnumType = self }, EI)
				items[itemName] = item
			end
			return item
		end })
		enums[enumName] = enum
	end
	return enum
end })

-- Small records -----------------------------------------------------------------------------------

local function record(name, defaults)
	local mt = { __type = name }
	mt.__index = function(_, key)
		if key == "AddToFilter" then
			return function(self, added)
				local list = table.clone(self.FilterDescendantsInstances)
				for _, item in if type(added) == "table" and getmetatable(added) == nil then added else { added } do table.insert(list, item) end
				self.FilterDescendantsInstances = list
			end
		end
		error(`{tostring(key)} is not a valid member of {name}`, 2)
	end
	return { new = function() return setmetatable(defaults(), mt) end }
end
Values.OverlapParams = record("OverlapParams", function()
	return { FilterDescendantsInstances = {}, FilterType = Values.Enum.RaycastFilterType.Exclude, MaxParts = 0, CollisionGroup = "Default", RespectCanCollide = false, BruteForceAllSlow = false, Tolerance = 0 }
end)
Values.RaycastParams = record("RaycastParams", function()
	return { FilterDescendantsInstances = {}, FilterType = Values.Enum.RaycastFilterType.Exclude, IgnoreWater = false, CollisionGroup = "Default", RespectCanCollide = false, BruteForceAllSlow = false }
end)
local TI = class("TweenInfo")
Values.TweenInfo = { new = function(t, style, direction, repeats, reverses, delayTime)
	return setmetatable({
		Time = t or 1, EasingStyle = style or Values.Enum.EasingStyle.Quad, EasingDirection = direction or Values.Enum.EasingDirection.Out,
		RepeatCount = repeats or 0, Reverses = reverses or false, DelayTime = delayTime or 0,
	}, TI)
end }
local RND = class("Random")
function RND.methods.NextNumber(_, a, b) return (a or 0) + math.random() * ((b or 1) - (a or 0)) end
function RND.methods.NextInteger(_, a, b) return math.random(a, b) end
function RND.methods.NextUnitVector()
	local z, a = math.random() * 2 - 1, math.random() * 2 * math.pi
	local r = math.sqrt(1 - z * z)
	return v3(r * math.cos(a), r * math.sin(a), z)
end
function RND.methods.Clone(a) return a end
function RND.methods.Shuffle(_, list)
	for i = #list, 2, -1 do
		local j = math.random(1, i)
		list[i], list[j] = list[j], list[i]
	end
end
Values.Random = { new = function() return setmetatable({}, RND) end }
local BC = class("BrickColor")
Values.BrickColor = { new = function(name) return setmetatable({ Name = tostring(name), Color = c3(0.5, 0.5, 0.5) }, BC) end }

local PP = class("PhysicalProperties")
Values.PhysicalProperties = { new = function(density, friction, elasticity)
	return setmetatable({ Density = density, Friction = friction or 0.3, Elasticity = elasticity or 0.5, FrictionWeight = 1, ElasticityWeight = 1 }, PP)
end }

-- A constructor that is missing here is a gap in the harness, not a mistake in the game.
for name, library in Values do
	if type(library) == "table" and getmetatable(library) == nil and string.match(name, "^%u") then
		setmetatable(library, { __index = function(_, key) return Values.gap(`{name}.{tostring(key)}`) end })
	end
end

-- Mixes two values, for tweens.
function Values.mix(a, b, t)
	if type(a) == "number" then return a + (b - a) * t end
	if type(a) == "boolean" then return if t >= 1 then b else a end
	return a:Lerp(b, t)
end
