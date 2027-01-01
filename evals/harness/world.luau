-- A small imitation of a Roblox server or client with its own clock. It runs the scripts of one
-- game and records what they do. Anything it does not imitate is reported as a gap, never as a
-- failure of the game.
--
-- What is a model and not the engine: characters stand still, nothing falls, and the camera script
-- is reduced to "keep looking where the camera looked last, 12 studs behind the character".

local World = {}
SEED = 7

local FRAME = 1 / 60
local V, CFrame, Enum = Values, Values.CFrame, Values.Enum
local D = newproxy(false) -- Key for an instance's hidden data.

local Signal = { __type = "RBXScriptSignal" }
Signal.__index = Signal
local Connection = { __type = "RBXScriptConnection" }
Connection.__index = Connection
local Inst = { __type = "Instance" }

local function isInstance(x): boolean return type(x) == "table" and getmetatable(x) == Inst end

-- Class information comes from the same Roblox definitions that the type check uses.
local function findMember(class: string, name: string): string?
	local c = SCHEMA[class]
	while c do
		if c.members[name] then return c.members[name] end
		c = SCHEMA[c.parent]
	end
	return nil
end
local function isA(class: string, wanted: string): boolean
	local c: string? = class
	while c do
		if c == wanted then return true end
		c = SCHEMA[c] and SCHEMA[c].parent
	end
	return false
end

local DEFAULTS = {
	number = 0, boolean = false, string = "",
	Vector3 = V.v3(), Vector2 = V.v2(), CFrame = CFrame.identity, Color3 = V.c3(0.64, 0.64, 0.64),
	UDim2 = V.UDim2.new(), UDim = V.UDim.new(), NumberRange = V.NumberRange.new(0),
	NumberSequence = V.NumberSequence.new(0), ColorSequence = V.ColorSequence.new(V.c3(1, 1, 1)),
	BrickColor = V.BrickColor.new("Medium stone grey"), ContentId = "",
}
-- Real defaults that matter to scripts.
local CLASS_DEFAULTS: { [string]: { [string]: any } } = {
	BasePart = { Size = V.v3(4, 1, 2), CanCollide = true, CanQuery = true, CanTouch = true, Material = Enum.Material.Plastic, CastShadow = true },
	Humanoid = { Health = 100, MaxHealth = 100, WalkSpeed = 16, JumpPower = 50, JumpHeight = 7.2, HipHeight = 2, RigType = Enum.HumanoidRigType.R15 },
	ParticleEmitter = { Enabled = true, Rate = 20, Lifetime = V.NumberRange.new(5, 10), Speed = V.NumberRange.new(5) },
	Sound = { Volume = 0.5, PlaybackSpeed = 1 },
	GuiObject = { Visible = true },
	LayerCollector = { Enabled = true },
	AnimationTrack = { Speed = 1, WeightCurrent = 1, WeightTarget = 1 },
	Camera = { FieldOfView = 70, CameraType = Enum.CameraType.Custom, ViewportSize = V.v2(1280, 720) },
	Player = { CharacterAutoLoads = true },
	PointLight = { Enabled = true }, Beam = { Enabled = true }, Trail = { Enabled = true },
	Highlight = { Enabled = true }, InputContext = { Enabled = true }, InputAction = { Enabled = true }, Smoke = { Enabled = true }, Instance = { Archivable = true },
	Workspace = { Gravity = 196.2, FallenPartsDestroyHeight = -500 },
}

function World.new(options: { side: string })
	local world: any = { now = 0, errors = {}, output = {}, activity = {}, newest = {}, serverTime = 1.8e9 }
	local onServer = options.side == "server"
	math.randomseed(SEED) -- The same luck for every game.
	local METHODS: { [string]: any } = {}
	local classMethods: { [string]: { [string]: any } } = {}

	-- Scheduler --------------------------------------------------------------------------------

	local queue: { any } = {}
	local deferred: { any } = {}
	local sequence = 0

	local function resume(thread: thread, ...)
		if coroutine.status(thread) ~= "suspended" then return end
		local ok, message = coroutine.resume(thread, ...)
		if not ok then table.insert(world.errors, tostring(message)) end
	end
	local function toThread(f: any): thread return if type(f) == "thread" then f else coroutine.create(f) end
	local function schedule(seconds: number, thread: thread, ...)
		sequence += 1
		table.insert(queue, { at = world.now + math.max(seconds, FRAME / 2), from = world.now, order = sequence, thread = thread, args = table.pack(...) })
	end
	local function runQueue()
		local due, later = {}, {}
		for _, item in queue do table.insert(if item.at <= world.now + 1e-9 then due else later, item) end
		queue = later
		table.sort(due, function(a, b) return if a.at == b.at then a.order < b.order else a.at < b.at end)
		for _, item in due do
			if item.waiting then resume(item.thread, world.now - item.from) else resume(item.thread, table.unpack(item.args, 1, item.args.n)) end
		end
		while #deferred > 0 do
			local now = deferred
			deferred = {}
			for _, item in now do resume(item.thread, table.unpack(item.args, 1, item.args.n)) end
		end
	end
	local task = {
		spawn = function(f, ...) local t = toThread(f) resume(t, ...) return t end,
		defer = function(f, ...) local t = toThread(f) table.insert(deferred, { thread = t, args = table.pack(...) }) return t end,
		delay = function(seconds, f, ...) local t = toThread(f) schedule(seconds or 0, t, ...) return t end,
		wait = function(seconds)
			schedule(seconds or 0, coroutine.running())
			queue[#queue].waiting = true
			return coroutine.yield()
		end,
		cancel = function(t)
			for i = #queue, 1, -1 do if queue[i].thread == t then table.remove(queue, i) end end
			for i = #deferred, 1, -1 do if deferred[i].thread == t then table.remove(deferred, i) end end
			if coroutine.status(t) == "suspended" then coroutine.close(t) end
		end,
		synchronize = function() end,
		desynchronize = function() end,
	}

	-- Signals ----------------------------------------------------------------------------------

	local function newSignal(): any return setmetatable({ list = {} }, Signal) end
	local function fire(signal: any, ...)
		for _, connection in table.clone(signal.list) do
			if connection.Connected then
				if connection.once then connection:Disconnect() end
				if connection.thread then resume(connection.thread, ...) else task.spawn(connection.fn, ...) end
			end
		end
	end
	function Signal.Connect(self, fn)
		assert(type(fn) == "function", "Attempt to connect failed: Passed value is not a function")
		local connection = setmetatable({ Connected = true, fn = fn, signal = self }, Connection)
		table.insert(self.list, connection)
		return connection
	end
	Signal.ConnectParallel = Signal.Connect
	Signal.connect = Signal.Connect
	function Signal.Once(self, fn) local c: any = Signal.Connect(self, fn) c.once = true return c end
	function Signal.Wait(self)
		local c: any = setmetatable({ Connected = true, signal = self, once = true, thread = coroutine.running() }, Connection)
		table.insert(self.list, c)
		return coroutine.yield()
	end
	Signal.wait = Signal.Wait
	function Connection.Disconnect(self: any)
		self.Connected = false
		local i = table.find(self.signal.list, self)
		if i then table.remove(self.signal.list, i) end
	end
	Connection.disconnect = Connection.Disconnect

	-- Instances --------------------------------------------------------------------------------

	local game: any

	local function signalOf(inst: any, name: string): any
		local d = rawget(inst, D)
		if not d.signals[name] then d.signals[name] = newSignal() end
		return d.signals[name]
	end
	local function notify(inst: any, name: string, ...)
		local d = rawget(inst, D)
		if d and d.signals[name] then fire(d.signals[name], ...) end
	end
	local function create(class: string, name: string?, parent: any?): any
		local inst = setmetatable({}, Inst)
		rawset(inst, D, { class = class, name = name or class, children = {}, props = {}, signals = {}, attributes = {}, tags = {} })
		if parent then (inst :: any).Parent = parent end
		return inst
	end
	world.create = create
	local function inGame(inst: any): boolean
		while inst do
			if inst == game then return true end
			inst = rawget(inst, D).parent
		end
		return false
	end
	local function eachDescendant(inst: any, visit: (any) -> ())
		for _, child in table.clone(rawget(inst, D).children) do
			visit(child)
			eachDescendant(child, visit)
		end
	end
	-- Something the player could see or hear.
	-- Whether it can be seen is decided at the end of the frame, because scripts often set
	-- properties after they set the parent.
	local noticed: { any } = {}
	local function active(kind: string, inst: any, amount: number?)
		table.insert(noticed, { at = world.now, kind = kind, inst = inst, amount = amount })
	end
	local function resolveActivity()
		local list = noticed
		noticed = {}
		for _, item in list do
			local inst = item.inst
			if not inGame(inst) then continue end
			local class = inst.ClassName
			local emitter = class == "ParticleEmitter" or class == "Smoke"
			local visible = false
			if class == "ParticleEmitter" then
				visible = if item.kind == "emit" then (item.amount or 16) > 0 else inst.Enabled and inst.Rate > 0
			elseif class == "Smoke" or class == "Beam" or class == "Trail" or class == "Highlight" or isA(class, "Light") then
				visible = inst.Enabled
			elseif isA(class, "BasePart") then
				visible = item.kind == "tween" or inst.Transparency < 1
			elseif isA(class, "FaceInstance") or isA(class, "GuiObject") or isA(class, "HandleAdornment") or class == "Explosion" then
				visible = true
			end
			if not visible then continue end
			local holder = inst
			while holder and not isA(holder.ClassName, "BasePart") and holder.ClassName ~= "Attachment" do holder = holder.Parent end
			if isA(class, "HandleAdornment") and inst.Adornee then holder = inst.Adornee end
			local textures = {}
			for _, key in { "Texture", "TextureID", "TextureId", "Image", "MeshId" } do
				for _, x in { inst, table.unpack(inst:GetChildren()) } do
					local kind = findMember(x.ClassName, key)
					if kind and kind ~= "method" and kind ~= "signal" and type(x[key]) == "string" and x[key] ~= "" then table.insert(textures, x[key]) end
				end
			end
			table.insert(world.activity, {
				at = item.at, kind = item.kind, inst = inst, emitter = emitter, part = isA(class, "BasePart"), textures = textures,
				position = if not holder then nil elseif holder.ClassName == "Attachment" then holder.WorldPosition else holder.Position,
			})
		end
	end
	local function setParent(inst: any, parent: any?)
		local d = rawget(inst, D)
		if d.parent == parent then return end
		if d.destroyed then error(`The Parent property of {d.name} is locked, current parent: NULL`, 3) end
		if parent ~= nil and not isInstance(parent) then error("Invalid argument: Instance expected for Parent", 3) end
		local was = d.parent ~= nil and inGame(d.parent)
		if d.parent then
			local old = d.parent
			local siblings = rawget(old, D).children
			table.remove(siblings, table.find(siblings, inst) :: number)
			d.parent = nil
			notify(old, "ChildRemoved", inst)
			local up = old
			while up do notify(up, "DescendantRemoving", inst) up = rawget(up, D).parent end
		end
		d.parent = parent
		if parent then
			table.insert(rawget(parent, D).children, inst)
			notify(parent, "ChildAdded", inst)
			local up = parent
			while up do
				notify(up, "DescendantAdded", inst)
				eachDescendant(inst, function(x) notify(up, "DescendantAdded", x) end)
				up = rawget(up, D).parent
			end
			if not was and inGame(parent) then
				active("added", inst)
				eachDescendant(inst, function(x) active("added", x) end)
			end
		end
		notify(inst, "AncestryChanged", inst, parent)
		eachDescendant(inst, function(x) notify(x, "AncestryChanged", inst, parent) end)
	end
	world.setParent = setParent

	local function defaultFor(class: string, key: string, memberType: string, quiet: boolean?): any
		local c: string? = class
		while c do
			local found = CLASS_DEFAULTS[c] and CLASS_DEFAULTS[c][key]
			if found ~= nil then return found end
			c = SCHEMA[c] and SCHEMA[c].parent
		end
		if string.sub(memberType, -1) == "?" then return nil end
		local enumName = string.match(memberType, "^Enum(%w+)$")
		if enumName then return Enum[enumName].Default end
		local value = DEFAULTS[memberType]
		if value == nil and not quiet and memberType ~= "any" then return V.gap(`{class}.{key}`) end
		return value
	end

	local function setRaw(inst: any, key: string, value: any)
		local d = rawget(inst, D)
		local old = d.props[key]
		if old == nil then old = defaultFor(d.class, key, findMember(d.class, key) :: string, true) end
		if old == value and type(old) == type(value) then return end
		d.props[key] = if value == nil then V else value -- V stands for an explicit nil.
		notify(inst, "Changed", if isA(d.class, "ValueBase") then value else key)
		notify(inst, "change:" .. key)
	end

	Inst.__tostring = function(self) return rawget(self, D).name end
	Inst.__index = function(self, key)
		local d = rawget(self, D)
		if key == "Parent" then return d.parent end
		if key == "Name" then return d.name end
		if key == "ClassName" then return d.class end
		if key == "parent" or key == "className" then return self[string.upper(string.sub(key, 1, 1)) .. string.sub(key, 2)] end
		local value = d.props[key]
		if value ~= nil then return if value == V then nil else value end
		-- Old, and missing from the definitions, but it still works in Roblox.
		if key == "AnimationPlayed" and d.class == "Humanoid" then return signalOf(self:FindFirstChildOfClass("Animator"), key) end
		local memberType = findMember(d.class, key)
		if memberType == "method" then
			local c: string? = d.class
			while c do
				if classMethods[c] and classMethods[c][key] then return classMethods[c][key] end
				c = SCHEMA[c] and SCHEMA[c].parent
			end
			return V.gap(`{d.class}:{key}()`)
		elseif memberType == "signal" then
			if key == "Touched" or key == "TouchEnded" then return V.gap(`{d.class}.{key}`) end
			return signalOf(self, key)
		elseif memberType then
			if key == "Position" and isA(d.class, "BasePart") then return self.CFrame.Position end
			if key == "WorldPosition" and d.class == "Attachment" then return self.WorldCFrame.Position end
			if key == "WorldCFrame" and d.class == "Attachment" then
				return (if d.parent and isA(d.parent.ClassName, "BasePart") then d.parent.CFrame else CFrame.identity) * self.CFrame
			end
			if key == "Position" and d.class == "Attachment" then return self.CFrame.Position end
			if key == "RootPart" and d.class == "Humanoid" then return d.parent and d.parent:FindFirstChild("HumanoidRootPart") end
			if key == "TimeLength" then return 1 end
			return defaultFor(d.class, key, memberType)
		end
		for _, child in d.children do
			if rawget(child, D).name == key then return child end
		end
		error(`{tostring(key)} is not a valid member of {d.class} "{self:GetFullName()}"`, 2)
	end
	Inst.__newindex = function(self, key, value)
		local d = rawget(self, D)
		if key == "Parent" then setParent(self, value) return end
		if key == "Name" then d.name = value notify(self, "change:Name") return end
		local memberType = findMember(d.class, key)
		if not memberType or memberType == "method" or memberType == "signal" then
			error(`{tostring(key)} is not a valid member of {d.class} "{self:GetFullName()}"`, 2)
		end
		if d.class == "Humanoid" and key == "Health" then
			local before = self.Health
			if value ~= value then error("Health set to NaN", 2) end
			local after = math.clamp(value, 0, self.MaxHealth)
			setRaw(self, "Health", after)
			if after ~= before then
				table.insert(world.healthChanges, { at = world.now, humanoid = self, change = after - before })
				notify(self, "HealthChanged", after)
				if after == 0 then notify(self, "Died") end
			end
			return
		end
		if key == "Position" and isA(d.class, "BasePart") then setRaw(self, "CFrame", self.CFrame.Rotation + value) return end
		if (key == "Orientation" or key == "Rotation") and isA(d.class, "BasePart") then
			setRaw(self, "CFrame", CFrame.fromOrientation(math.rad(value.X), math.rad(value.Y), math.rad(value.Z)) + self.Position)
			return
		end
		if key == "Position" and d.class == "Attachment" then setRaw(self, "CFrame", self.CFrame.Rotation + value) return end
		if key == "WorldPosition" and d.class == "Attachment" then
			setRaw(self, "CFrame", CFrame.new(d.parent.CFrame:PointToObjectSpace(value)))
			return
		end
		if key == "WorldCFrame" and d.class == "Attachment" then setRaw(self, "CFrame", d.parent.CFrame:ToObjectSpace(value)) return end
		local hidden = key == "Transparency" and isA(d.class, "BasePart") and self.Transparency >= 1
		setRaw(self, key, value)
		if hidden and value < 1 and inGame(self) then active("shown", self) end
		if (key == "Enabled" or key == "Playing") and value == true and inGame(self) then active("enabled", self) end
	end
	world.healthChanges = {}

	local function methods(class: string, list: { [string]: any }) classMethods[class] = list end
	local function find(inst: any, test: (any) -> boolean, recursive: boolean?): any
		for _, child in rawget(inst, D).children do if test(child) then return child end end
		if recursive then
			for _, child in rawget(inst, D).children do
				local found = find(child, test, true)
				if found then return found end
			end
		end
		return nil
	end
	local function findUp(inst: any, test: (any) -> boolean): any
		local up = rawget(inst, D).parent
		while up do
			if test(up) then return up end
			up = rawget(up, D).parent
		end
		return nil
	end
	local tagSignals: { [string]: any } = {}
	local function tagSignal(tag: string, kind: string)
		local key = kind .. tag
		tagSignals[key] = tagSignals[key] or newSignal()
		return tagSignals[key]
	end
	local function cloneOf(inst: any): any
		local d = rawget(inst, D)
		local copy = create(d.class, d.name)
		local c = rawget(copy, D)
		for key, value in d.props do c.props[key] = value end
		for key, value in d.attributes do c.attributes[key] = value end
		for key in d.tags do c.tags[key] = true end
		for _, child in d.children do cloneOf(child).Parent = copy end
		return copy
	end
	local function addTag(inst, tag) rawget(inst, D).tags[tag] = true fire(tagSignal(tag, "+"), inst) end
	local function removeTag(inst, tag) rawget(inst, D).tags[tag] = nil fire(tagSignal(tag, "-"), inst) end

	local base: any = {
		FindFirstChild = function(self, name, recursive) return find(self, function(x) return x.Name == name end, recursive) end,
		FindFirstChildOfClass = function(self, class) return find(self, function(x) return x.ClassName == class end) end,
		FindFirstChildWhichIsA = function(self, class, recursive) return find(self, function(x) return isA(x.ClassName, class) end, recursive) end,
		FindFirstDescendant = function(self, name) return find(self, function(x) return x.Name == name end, true) end,
		FindFirstAncestor = function(self, name) return findUp(self, function(x) return x.Name == name end) end,
		FindFirstAncestorOfClass = function(self, class) return findUp(self, function(x) return x.ClassName == class end) end,
		FindFirstAncestorWhichIsA = function(self, class) return findUp(self, function(x) return isA(x.ClassName, class) end) end,
		WaitForChild = function(self, name, timeout)
			local started = world.now
			while true do
				local found = self:FindFirstChild(name)
				if found then return found end
				if timeout and world.now - started >= timeout then return nil end
				task.wait()
			end
		end,
		GetChildren = function(self) return table.clone(rawget(self, D).children) end,
		GetDescendants = function(self) local out = {} eachDescendant(self, function(x) table.insert(out, x) end) return out end,
		IsA = function(self, class) return isA(self.ClassName, class) end,
		IsDescendantOf = function(self, other) return findUp(self, function(x) return x == other end) ~= nil end,
		IsAncestorOf = function(self, other) return findUp(other, function(x) return x == self end) ~= nil end,
		Clone = function(self) return cloneOf(self) end,
		Destroy = function(self)
			local d = rawget(self, D)
			if d.destroyed then return end
			notify(self, "Destroying")
			setParent(self, nil)
			d.destroyed = true
			for _, child in table.clone(d.children) do child:Destroy() end
			for _, signal in d.signals do
				for _, connection in table.clone(signal.list) do connection:Disconnect() end
			end
		end,
		ClearAllChildren = function(self) for _, child in self:GetChildren() do child:Destroy() end end,
		GetFullName = function(self)
			local path, up = self.Name, self.Parent
			while up and up ~= game do path = `{up.Name}.{path}` up = up.Parent end
			return path
		end,
		GetAttribute = function(self, name) return rawget(self, D).attributes[name] end,
		GetAttributes = function(self) return table.clone(rawget(self, D).attributes) end,
		SetAttribute = function(self, name, value)
			if isInstance(value) or type(value) == "function" then error("Attribute type is not supported", 2) end
			if rawget(self, D).attributes[name] == value then return end
			rawget(self, D).attributes[name] = value
			notify(self, "AttributeChanged", name)
			notify(self, "attribute:" .. name)
		end,
		GetAttributeChangedSignal = function(self, name) return signalOf(self, "attribute:" .. name) end,
		GetPropertyChangedSignal = function(self, name) return signalOf(self, "change:" .. name) end,
		AddTag = addTag, RemoveTag = removeTag,
		HasTag = function(self, tag) return rawget(self, D).tags[tag] == true end,
		GetTags = function(self) local out = {} for tag in rawget(self, D).tags do table.insert(out, tag) end return out end,
	}
	base.findFirstChild = base.FindFirstChild
	methods("Instance", base)
	methods("Object", base)

	local function partsOf(model: any): { any }
		local out = {}
		eachDescendant(model, function(x) if isA(x.ClassName, "BasePart") then table.insert(out, x) end end)
		return out
	end
	local function pivotOf(model: any): any
		if isA(model.ClassName, "BasePart") then return model.CFrame end
		local main = model.PrimaryPart or partsOf(model)[1]
		return if main then main.CFrame else CFrame.identity
	end
	methods("PVInstance", {
		GetPivot = pivotOf,
		PivotTo = function(self, target)
			if isA(self.ClassName, "BasePart") then self.CFrame = target return end
			local change = target * pivotOf(self):Inverse()
			for _, part in partsOf(self) do part.CFrame = change * part.CFrame end
		end,
	})
	methods("Model", {
		GetBoundingBox = function(self) return pivotOf(self), V.v3(4, 6, 2) end,
		GetExtentsSize = function() return V.v3(4, 6, 2) end,
		MoveTo = function(self, position) self:PivotTo(pivotOf(self).Rotation + position) end,
		SetPrimaryPartCFrame = function(self, target) self:PivotTo(target) end,
		GetPrimaryPartCFrame = function(self) return self.PrimaryPart.CFrame end,
		GetScale = function() return 1 end, ScaleTo = function() end,
	})
	methods("BasePart", {
		ApplyImpulse = function() end, ApplyAngularImpulse = function() end, GetMass = function() return 1 end,
		SetNetworkOwner = function() end, GetNetworkOwner = function() return nil end,
		CanSetNetworkOwnership = function(self) return not self.Anchored end, GetConnectedParts = function(self) return { self } end,
		GetClosestPointOnSurface = function(self, p) return p end, GetVelocityAtPosition = function() return V.v3() end,
	})
	methods("Humanoid", {
		TakeDamage = function(self, amount)
			if self.Parent and self.Parent:FindFirstChildOfClass("ForceField") then return end
			if self.Health > 0 then self.Health -= amount end
		end,
		ChangeState = function(self, state) rawget(self, D).state = state end,
		GetState = function(self) return rawget(self, D).state or Enum.HumanoidStateType[if self.Health > 0 then "Running" else "Dead"] end,
		SetStateEnabled = function() end, GetStateEnabled = function() return true end,
		Move = function() end, MoveTo = function() end, UnequipTools = function() end, EquipTool = function() end,
	})

	-- Animation --------------------------------------------------------------------------------

	local playing: { any } = {}
	methods("Animator", {
		LoadAnimation = function(self, animation)
			assert(isInstance(animation) and animation.ClassName == "Animation", "Argument 1 missing or not an Animation")
			local track = create("AnimationTrack", animation.Name)
			local d = rawget(track, D)
			d.props.Animation, d.props.Length, d.animator = animation, 1.2, self
			return track
		end,
		GetPlayingAnimationTracks = function(self)
			local out = {}
			for _, track in playing do if rawget(track, D).animator == self then table.insert(out, track) end end
			return out
		end,
	})
	classMethods.Humanoid.LoadAnimation = function(self, animation) return self:FindFirstChildOfClass("Animator"):LoadAnimation(animation) end
	local function stopTrack(track: any)
		local i = table.find(playing, track)
		if not i then return end
		table.remove(playing, i)
		setRaw(track, "IsPlaying", false)
		notify(track, "Stopped")
		notify(track, "Ended")
	end
	methods("AnimationTrack", {
		Play = function(self, _, _, speed)
			local d = rawget(self, D)
			d.props.TimePosition = 0
			d.props.Speed = speed or 1
			d.passed = {}
			if not table.find(playing, self) then table.insert(playing, self) end
			setRaw(self, "IsPlaying", true)
			notify(d.animator, "AnimationPlayed", self)
		end,
		Stop = stopTrack,
		AdjustSpeed = function(self, speed) rawget(self, D).props.Speed = speed or 1 end,
		AdjustWeight = function() end,
		GetMarkerReachedSignal = function(self, name) return signalOf(self, "marker:" .. name) end,
		GetTimeOfKeyframe = function() return V.gap("AnimationTrack:GetTimeOfKeyframe()") end,
	})
	local function stepAnimations()
		for _, track in table.clone(playing) do
			local d = rawget(track, D)
			if not inGame(d.animator) then stopTrack(track) continue end
			d.props.TimePosition += FRAME * d.props.Speed
			for name, at in options.markers or {} do
				if d.props.TimePosition >= at and not d.passed[name] then
					d.passed[name] = true
					table.insert(world.markers, { at = world.now, animator = d.animator, name = name })
					notify(track, "marker:" .. name, "")
				end
			end
			if d.props.TimePosition >= d.props.Length then stopTrack(track) end
		end
	end
	world.markers = {}

	-- Services --------------------------------------------------------------------------------

	game = create("DataModel", "Game")
	world.game = game
	local services: { [string]: any } = {}
	local function service(name: string): any
		if services[name] then return services[name] end
		if not SCHEMA[name] then error(`'{name}' is not a valid Service name`, 3) end
		local made = create(name, name)
		rawget(made, D).parent = game
		table.insert(rawget(game, D).children, made)
		services[name] = made
		return made
	end
	world.service = service
	methods("ServiceProvider", { GetService = function(_, name) return service(name) end, FindService = function(_, name) return services[name] end })
	methods("DataModel", {
		BindToClose = function() end, IsLoaded = function() return true end,
		GetService = function(_, name) return service(name) end, FindService = function(_, name) return services[name] end,
	})
	local Workspace, Players = service("Workspace"), service("Players")
	local RunService = service("RunService")
	for _, name in { "ReplicatedStorage", "ServerScriptService", "ServerStorage", "StarterPlayer", "StarterGui", "Lighting", "ReplicatedFirst", "SoundService", "GuiService", "UserInputService" } do service(name) end

	-- How many functions run every frame.
	function world.frameFunctions(): number
		local count = 0
		for _, signal in rawget(RunService, D).signals do count += #signal.list end
		return count
	end
	local renderSteps: { any } = {}
	world.renderSteps = function() return #renderSteps end
	methods("RunService", {
		IsServer = function() return onServer end, IsClient = function() return not onServer end,
		IsStudio = function() return false end, IsRunning = function() return true end, IsEdit = function() return false end,
		BindToRenderStep = function(_, name, priority, fn)
			table.insert(renderSteps, { name = name, priority = if type(priority) == "number" then priority else priority.Value, fn = fn })
			table.sort(renderSteps, function(a, b) return a.priority < b.priority end)
		end,
		UnbindFromRenderStep = function(_, name)
			for i = #renderSteps, 1, -1 do
				if renderSteps[i].name == name then table.remove(renderSteps, i) return end
			end
		end,
	})
	methods("Debris", { AddItem = function(_, inst, seconds)
		task.delay(seconds or 10, function() if isInstance(inst) then inst:Destroy() end end)
	end })
	methods("CollectionService", {
		AddTag = function(_, inst, tag) addTag(inst, tag) end, RemoveTag = function(_, inst, tag) removeTag(inst, tag) end,
		HasTag = function(_, inst, tag) return inst:HasTag(tag) end,
		GetTagged = function(_, tag) local out = {} eachDescendant(game, function(x) if x:HasTag(tag) then table.insert(out, x) end end) return out end,
		GetInstanceAddedSignal = function(_, tag) return tagSignal(tag, "+") end,
		GetInstanceRemovedSignal = function(_, tag) return tagSignal(tag, "-") end,
	})
	methods("ContentProvider", { PreloadAsync = function() task.wait() end, Preload = function() end })
	methods("HttpService", { GenerateGUID = function() sequence += 1 return `guid-{sequence}` end })
	methods("ParticleEmitter", { Emit = function(self, count) if inGame(self) then active("emit", self, count) end end, Clear = function() end })
	methods("Sound", {
		Play = function(self) if inGame(self) then active("sound", self) end task.delay(1, function() notify(self, "Ended", self.SoundId) end) end,
		Stop = function() end, Pause = function() end, Resume = function() end,
	})
	methods("SoundService", { PlayLocalSound = function(_, sound) active("sound", sound) end })
	methods("GuiService", { IsTenFootInterface = function() return false end, GetGuiInset = function() return V.v2(0, 36), V.v2() end })
	methods("UserInputService", { IsKeyDown = function() return false end, GetFocusedTextBox = function() return nil end })
	methods("Camera", {
		GetRenderCFrame = function(self) return self.CFrame end,
		WorldToViewportPoint = function(self, p) return V.v3(640, 360, (p - self.CFrame.Position).Magnitude), true end,
		WorldToScreenPoint = function(self, p) return V.v3(640, 360, (p - self.CFrame.Position).Magnitude), true end,
	})

	-- Tweens. They move in a straight line; only the start, the end and the length matter here.
	local tweens: { any } = {}
	methods("TweenService", {
		Create = function(_, inst, info, goal)
			assert(isInstance(inst), "Unable to cast value to Object")
			local tween = create("Tween")
			for key in goal do
				if not findMember(inst.ClassName, key) then error(`TweenService:Create no property named '{key}' for object '{inst.Name}'`, 2) end
			end
			local d = rawget(tween, D)
			d.props.Instance, d.props.TweenInfo, d.goal = inst, info, goal
			return tween
		end,
		GetValue = function(_, alpha) return math.clamp(alpha, 0, 1) end,
	})
	local function endTween(tween: any, state: string)
		local i = table.find(tweens, tween)
		if i then table.remove(tweens, i) notify(tween, "Completed", Enum.PlaybackState[state]) end
	end
	local function playTween(self)
		local d = rawget(self, D)
		for _, other in table.clone(tweens) do
			if other ~= self and other.Instance == self.Instance then
				for key in d.goal do if rawget(other, D).goal[key] ~= nil then endTween(other, "Cancelled") break end end
			end
		end
		d.startAt, d.from = world.now + self.TweenInfo.DelayTime, nil
		if not table.find(tweens, self) then table.insert(tweens, self) end
		if inGame(self.Instance) then active("tween", self.Instance) end
	end
	methods("TweenBase", { Play = playTween, Cancel = function(self) endTween(self, "Cancelled") end, Pause = function(self) endTween(self, "Paused") end })
	methods("Tween", classMethods.TweenBase)
	local function stepTweens()
		for _, tween in table.clone(tweens) do
			local d = rawget(tween, D)
			if world.now < d.startAt or not table.find(tweens, tween) then continue end
			if not d.from then
				d.from = {}
				for key in d.goal do d.from[key] = tween.Instance[key] end
			end
			local info = tween.TweenInfo
			local cycle = math.max(info.Time, 1e-6) * (if info.Reverses then 2 else 1)
			local through = (world.now - d.startAt) / cycle
			local finished = info.RepeatCount >= 0 and through >= info.RepeatCount + 1
			local t = if finished then 1 else through % 1
			if info.Reverses then t = if t < 0.5 then t * 2 else 2 - t * 2 end
			for key, target in d.goal do tween.Instance[key] = V.mix(d.from[key], target, t) end
			if finished then endTween(tween, "Completed") end
		end
	end

	-- Space queries --------------------------------------------------------------------------

	local function allowed(part: any, params: any?): boolean
		if not part.CanQuery then return false end
		if not params then return true end
		local listed = false
		for _, root in params.FilterDescendantsInstances do
			if part == root or part:IsDescendantOf(root) then listed = true break end
		end
		return listed == (params.FilterType == Enum.RaycastFilterType.Include or params.FilterType == Enum.RaycastFilterType.Whitelist)
	end
	local function query(params: any?, test: (any) -> boolean): { any }
		world.queries += 1
		local out = {}
		for _, part in partsOf(Workspace) do
			if allowed(part, params) and test(part) then
				table.insert(out, part)
				if params and params.MaxParts > 0 and #out >= params.MaxParts then break end
			end
		end
		return out
	end
	world.queries = 0
	local function boxDistance(center: any, half: any, point: any): number
		local p = center:PointToObjectSpace(point)
		return V.v3(math.max(math.abs(p.X) - half.X, 0), math.max(math.abs(p.Y) - half.Y, 0), math.max(math.abs(p.Z) - half.Z, 0)).Magnitude
	end
	local function boxQuery(center, size, params)
		-- Treats the part as a ball, which is close enough for small body parts.
		return query(params, function(part) return boxDistance(center, size / 2, part.Position) <= math.min(part.Size.X, part.Size.Y, part.Size.Z) / 2 end)
	end
	methods("WorldRoot", {
		GetPartBoundsInRadius = function(_, position, radius, params)
			return query(params, function(part) return boxDistance(part.CFrame, part.Size / 2, position) <= radius end)
		end,
		GetPartBoundsInBox = function(_, center, size, params) return boxQuery(center, size, params) end,
		GetPartsInPart = function(_, part, params)
			if part.Shape == Enum.PartType.Ball then
				local radius = math.min(part.Size.X, part.Size.Y, part.Size.Z) / 2
				return query(params, function(other) return other ~= part and boxDistance(other.CFrame, other.Size / 2, part.Position) <= radius end)
			end
			local found = boxQuery(part.CFrame, part.Size, params)
			local i = table.find(found, part)
			if i then table.remove(found, i) end
			return found
		end,
		Raycast = function(_, origin, direction, params)
			local best, bestPart, bestNormal = 1, nil, nil
			for _, part in partsOf(Workspace) do
				if not allowed(part, params) then continue end
				local o, d, half = part.CFrame:PointToObjectSpace(origin), part.CFrame:VectorToObjectSpace(direction), part.Size / 2
				local near, far, normal = 0, 1, nil
				for _, axis in { "X", "Y", "Z" } do
					if math.abs(d[axis]) < 1e-9 then
						if math.abs(o[axis]) > half[axis] then near = 2 end
					else
						local a, b = (-half[axis] - o[axis]) / d[axis], (half[axis] - o[axis]) / d[axis]
						if math.min(a, b) > near then near = math.min(a, b) normal = V.v3(if axis == "X" then 1 else 0, if axis == "Y" then 1 else 0, if axis == "Z" then 1 else 0) * -math.sign(d[axis]) end
						far = math.min(far, math.max(a, b))
					end
				end
				if normal and near <= far and near < best then best, bestPart, bestNormal = near, part, part.CFrame:VectorToWorldSpace(normal) end
			end
			if not bestPart then return nil end
			return { Instance = bestPart, Position = origin + direction * best, Normal = bestNormal, Material = bestPart.Material, Distance = (direction * best).Magnitude }
		end,
	})
	local function serverTime() return world.serverTime + world.now end
	methods("Workspace", { GetServerTimeNow = serverTime })

	-- Players and characters -----------------------------------------------------------------

	local function addPart(model: any, name: string, size: any, offset: any, at: any)
		local part = create("Part", name)
		part.Size = size
		part.CFrame = at + offset
		part.Parent = model
		return part
	end
	-- A standing R15 figure. `at` is the position of its root part.
	local function addFigure(name: string, parent: any, position: any, health: number?): any
		local at = CFrame.new(position)
		local model = create("Model", name)
		local root = addPart(model, "HumanoidRootPart", V.v3(2, 2, 1), V.v3(), at)
		root.Transparency = 1
		model.PrimaryPart = root
		local parts = {
			Head = { V.v3(1.2, 1.2, 1.2), V.v3(0, 1.6, 0) }, UpperTorso = { V.v3(2, 1.6, 1), V.v3(0, 0.2, 0) }, LowerTorso = { V.v3(2, 0.4, 1), V.v3(0, -0.8, 0) },
		}
		for _, side in { "Left", "Right" } do
			local x = if side == "Left" then -1 else 1
			parts[side .. "UpperArm"] = { V.v3(1, 1.2, 1), V.v3(1.5 * x, 0.4, 0) }
			parts[side .. "LowerArm"] = { V.v3(1, 1, 1), V.v3(1.5 * x, -0.2, 0) }
			parts[side .. "Hand"] = { V.v3(1, 0.3, 1), V.v3(1.5 * x, -0.85, 0) }
			parts[side .. "UpperLeg"] = { V.v3(1, 1.2, 1), V.v3(0.5 * x, -1.4, 0) }
			parts[side .. "LowerLeg"] = { V.v3(1, 1.2, 1), V.v3(0.5 * x, -2.1, 0) }
			parts[side .. "Foot"] = { V.v3(1, 0.3, 1), V.v3(0.5 * x, -2.85, 0) }
		end
		for partName, info in parts do addPart(model, partName, info[1], info[2], at) end
		local humanoid = create("Humanoid", "Humanoid")
		rawget(humanoid, D).props.MaxHealth = health or 100
		rawget(humanoid, D).props.Health = health or 100
		humanoid.Parent = model
		create("Animator", "Animator").Parent = humanoid
		model.Parent = parent
		return model
	end
	world.addFigure = addFigure

	methods("Players", {
		GetPlayers = function(self) local out = {} for _, x in self:GetChildren() do if x.ClassName == "Player" then table.insert(out, x) end end return out end,
		GetPlayerFromCharacter = function(self, model)
			for _, player in self:GetPlayers() do if model ~= nil and player.Character == model then return player end end
			return nil
		end,
		GetPlayerByUserId = function(self, id) for _, player in self:GetPlayers() do if player.UserId == id then return player end end return nil end,
	})
	methods("Player", {
		DistanceFromCharacter = function(self, point) return if self.Character then (self.Character.HumanoidRootPart.Position - point).Magnitude else 0 end,
		GetMouse = function() return V.gap("Player:GetMouse()") end,
	})
	local nextId = 0
	function world.spawnCharacter(player: any, position: any): any
		if player.Character then
			local old = player.Character
			notify(player, "CharacterRemoving", old)
			old:Destroy()
		end
		local character = addFigure(player.Name, Workspace, position)
		rawget(player, D).props.Character = character
		notify(player, "CharacterAdded", character)
		notify(player, "change:Character")
		return character
	end
	function world.addPlayer(name: string, position: any?): any
		nextId += 1
		local player = create("Player", name)
		rawget(player, D).props.UserId = 1000 + nextId
		rawget(player, D).props.DisplayName = name
		create("PlayerGui", "PlayerGui").Parent = player
		player.Parent = Players
		if not onServer and not rawget(Players, D).props.LocalPlayer then
			rawget(Players, D).props.LocalPlayer = player
			create("PlayerScripts", "PlayerScripts").Parent = player
		end
		notify(Players, "PlayerAdded", player)
		if position then world.spawnCharacter(player, position) end
		return player
	end
	function world.removePlayer(player: any)
		notify(Players, "PlayerRemoving", player)
		local character = player.Character
		if character then
			notify(player, "CharacterRemoving", character)
			character:Destroy()
		end
		rawget(player, D).props.Character = nil
		player:Destroy()
	end
	function world.kill(character: any) character.Humanoid.Health = 0 end

	-- Remotes ---------------------------------------------------------------------------------

	world.sent = {}
	local function sent(kind) return function(self, ...) table.insert(world.sent, { at = world.now, kind = kind, remote = self, args = table.pack(...) }) end end
	local remote = { FireServer = sent("server"), FireClient = sent("client"), FireAllClients = sent("all") }
	methods("RemoteEvent", remote)
	methods("BaseRemoteEvent", remote)
	methods("UnreliableRemoteEvent", remote)
	methods("BindableEvent", { Fire = function(self, ...) notify(self, "Event", ...) end })
	-- What a client sends. Roblox puts the player first.
	function world.request(remoteEvent: any, player: any, ...) notify(remoteEvent, "OnServerEvent", player, ...) end
	local boundActions: { any } = {}
	local function bind(name, fn, keys) table.insert(boundActions, 1, { name = name, fn = fn, keys = keys }) end
	methods("ContextActionService", {
		BindAction = function(_, name, fn, _, ...) bind(name, fn, { ... }) end,
		BindActionAtPriority = function(_, name, fn, _, _, ...) bind(name, fn, { ... }) end,
		UnbindAction = function(_, name)
			for i, bound in boundActions do if bound.name == name then table.remove(boundActions, i) return end end
		end,
		SetTitle = function() end, SetPosition = function() end, SetImage = function() end, SetDescription = function() end, GetButton = function() return nil end,
	})
	function world.pressKey(name: string)
		local input = { KeyCode = Enum.KeyCode[name], UserInputType = Enum.UserInputType.Keyboard, UserInputState = Enum.UserInputState.Begin }
		notify(service("UserInputService"), "InputBegan", input, false)
		for _, bound in table.clone(boundActions) do
			if table.find(bound.keys, input.KeyCode) then task.spawn(bound.fn, bound.name, input.UserInputState, input) end
		end
		-- The newer way: InputContext, InputAction, InputBinding.
		eachDescendant(game, function(x)
			if x.ClassName ~= "InputBinding" or x.KeyCode ~= input.KeyCode then return end
			local action = x.Parent
			local context = action and action.Parent
			if action.ClassName ~= "InputAction" or not action.Enabled or not context or context.ClassName ~= "InputContext" or not context.Enabled then return end
			notify(action, "Pressed")
			notify(action, "StateChanged", true)
			task.delay(0.1, function() notify(action, "Released") notify(action, "StateChanged", false) end)
		end)
	end

	-- Camera ----------------------------------------------------------------------------------

	local camera: any
	if not onServer then
		camera = create("Camera", "Camera", Workspace)
		rawget(camera, D).props.CFrame = CFrame.lookAt(V.v3(0, 9, 12), V.v3(0, 4, 0))
		rawget(Workspace, D).props.CurrentCamera = camera
	end
	world.shake = { angle = 0, distance = 0 }
	function world.resetShake() world.rest, world.maxShake = camera.CFrame, { angle = 0, distance = 0 } end
	local baseLook = camera and camera.CFrame.LookVector
	local function cameraPlace(look: any, offset: any): any
		local character = Players.LocalPlayer and Players.LocalPlayer.Character
		local focus = (if character then character.HumanoidRootPart.Position else V.v3(0, 3, 0)) + V.v3(0, 1.5, 0)
		local turn = CFrame.lookAlong(V.v3(), look)
		return turn + (focus + turn * offset - look * 12)
	end
	local function cameraScript()
		if camera.CameraType ~= Enum.CameraType.Custom then return end
		local character = Players.LocalPlayer and Players.LocalPlayer.Character
		local humanoid = character and character:FindFirstChildOfClass("Humanoid")
		camera.CFrame = cameraPlace(camera.CFrame.LookVector, if humanoid then humanoid.CameraOffset else V.v3())
	end
	local function watchCamera()
		local still = cameraPlace(baseLook, V.v3())
		local seen = camera.CFrame
		world.shake = { angle = math.deg(V.angleBetween(still, seen)), distance = (still.Position - seen.Position).Magnitude }
		if camera.FieldOfView ~= 70 then world.shake.distance += math.abs(camera.FieldOfView - 70) / 10 end
		-- The largest movement since resetShake, measured from where the camera was then.
		local rest = world.rest or still
		local zoom = math.abs(camera.FieldOfView - 70) / 10
		world.maxShake = world.maxShake or { angle = 0, distance = 0 }
		world.maxShake.angle = math.max(world.maxShake.angle, math.deg(V.angleBetween(rest, seen)))
		world.maxShake.distance = math.max(world.maxShake.distance, (rest.Position - seen.Position).Magnitude + zoom)
	end

	-- Running ---------------------------------------------------------------------------------

	local function frame()
		world.now += FRAME
		if not onServer then
			local steps = table.clone(renderSteps)
			local cameraDone = false
			for _, step in steps do
				if not cameraDone and step.priority > 200 then cameraDone = true cameraScript() end
				if table.find(renderSteps, step) then task.spawn(step.fn, FRAME) end
			end
			if not cameraDone then cameraScript() end
			notify(RunService, "PreRender", FRAME)
			notify(RunService, "RenderStepped", FRAME)
			watchCamera()
		end
		notify(RunService, "PreAnimation", FRAME)
		stepAnimations()
		notify(RunService, "Stepped", world.now, FRAME)
		notify(RunService, "PreSimulation", FRAME)
		stepTweens()
		notify(RunService, "PostSimulation", FRAME)
		notify(RunService, "Heartbeat", FRAME)
		runQueue()
		resolveActivity()
	end
	function world.step(seconds: number)
		local untilTime = world.now + seconds - 1e-9
		while world.now < untilTime do frame() end
	end
	function world.pendingTasks() return #queue end

	local env: any
	local loaded: { [any]: any } = {}
	local function run(inst: any): (...any)
		local source = rawget(inst, D).source
		local chunk, problem = loadstring(source, "=" .. rawget(inst, D).path)
		if not chunk then error(`{rawget(inst, D).path}: {problem}`, 0) end
		setfenv(chunk, setmetatable({ script = inst }, { __index = env }) :: any)
		return chunk()
	end
	local stringRequire
	local function require(target: any)
		if type(target) == "string" then target = V.gap("require with a path") end
		if not isInstance(target) or target.ClassName ~= "ModuleScript" then error("Attempted to call require with invalid argument(s).", 2) end
		if loaded[target] == nil then
			local value = run(target)
			if value == nil then error(`Module code did not return exactly one value: {target:GetFullName()}`, 2) end
			loaded[target] = value
		end
		return loaded[target]
	end
	local function log(...)
		local words = {}
		for i = 1, select("#", ...) do words[i] = tostring((select(i, ...))) end
		table.insert(world.output, table.concat(words, " "))
	end
	local instanceLibrary = {
		new = function(class, parent)
			if not SCHEMA[class] then error(`Unable to create an Instance of type "{tostring(class)}"`, 2) end
			local made = create(class, nil, parent)
			return made
		end,
		fromExisting = function(inst) return cloneOf(inst) end,
	}
	local function kindOf(x: any): string
		local mt = if type(x) == "table" then getmetatable(x) else nil
		return if type(mt) == "table" and mt.__type then mt.__type else type(x)
	end
	env = setmetatable({
		game = game, workspace = Workspace, Game = game, Workspace = Workspace, require = require, task = task, print = log, warn = log,
		Instance = instanceLibrary, Enum = Enum,
		Vector3 = V.Vector3, Vector2 = V.Vector2, CFrame = CFrame, Color3 = V.Color3, UDim = V.UDim, UDim2 = V.UDim2,
		NumberRange = V.NumberRange, NumberSequence = V.NumberSequence, NumberSequenceKeypoint = V.NumberSequenceKeypoint,
		ColorSequence = V.ColorSequence, ColorSequenceKeypoint = V.ColorSequenceKeypoint, TweenInfo = V.TweenInfo, Random = V.Random,
		BrickColor = V.BrickColor, OverlapParams = V.OverlapParams, RaycastParams = V.RaycastParams,
		typeof = kindOf,
		type = function(x) local kind = kindOf(x) return if kind == type(x) then kind else "userdata" end,
		wait = task.wait, spawn = task.defer, delay = task.delay,
		tick = serverTime, time = function() return world.now end, elapsedTime = function() return world.now end,
		os = { clock = function() return 5000 + world.now end, time = function() return math.floor(serverTime()) end, date = os.date, difftime = os.difftime },
		shared = {}, _G = {}, PhysicalProperties = V.PhysicalProperties,
		UserSettings = function() return create("UserSettings") end,
	}, { __index = function(_, name)
		local found = (getfenv() :: any)[name]
		if found == nil and GLOBALS[name] then return V.gap(name) end
		return found
	end })

	-- Puts the game's files where the Rojo project puts them, then starts the scripts.
	function world.start()
		local roots = { shared = service("ReplicatedStorage"), server = service("ServerScriptService"), client = create("StarterPlayerScripts", "StarterPlayerScripts", service("StarterPlayer")) }
		local names = { shared = "Shared", server = "Server", client = "Client" }
		local folders: { [string]: any } = {}
		for side, root in roots do folders[side] = create("Folder", names[side], root) end
		create("Folder", "Content", service("ReplicatedStorage"))
		local scripts = {}
		for _, file in FILES do
			local parent = folders[file.folders[1]]
			for i = 2, #file.folders do
				local nextParent = parent:FindFirstChild(file.folders[i])
				parent = nextParent or create("Folder", file.folders[i], parent)
			end
			local inst = create(file.class, file.name)
			rawget(inst, D).source, rawget(inst, D).path = file.source, file.path
			if file.isInit then
				-- A folder with an init file is itself the script.
				for _, child in parent:GetChildren() do child.Parent = inst end
				inst.Name = parent.Name
				local above = parent.Parent
				parent:Destroy()
				inst.Parent = above
			else
				inst.Parent = parent
			end
			if file.class == (if onServer then "Script" else "LocalScript") then table.insert(scripts, inst) end
		end
		noticed = {}
		for _, inst in scripts do task.spawn(run, inst) end
	end

	-- The world that every test starts with.
	local ground = create("Part", "Baseplate")
	ground.Anchored = true
	ground.Size = V.v3(512, 16, 512)
	ground.CFrame = CFrame.new(0, -8, 0)
	ground.Material = Enum.Material.Grass
	ground.Parent = Workspace
	create("Folder", "Dummies", Workspace)
	local terrain = create("Terrain", "Terrain")
	rawget(terrain, D).props.CanQuery = false
	rawget(Workspace, D).props.Terrain = terrain
	terrain.Parent = Workspace
	return world
end
