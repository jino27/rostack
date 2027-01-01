// Other ways to write the same tasks, for harness.test.mjs. Each is a reference solution with some files
// or lines replaced. Names starting with ok_ are correct, and bad_ ones contain one mistake.

const C="src/client/SlamClient.luau",F="src/client/SlamEffects.luau",S="src/client/CameraShake.luau",SV="src/server/SlamServer.luau",SB="src/server/GroundSlam.server.luau",H="src/server/HealServer.server.luau";
const fx=(body,top="")=>({[F]:`--!strict
local Debris = game:GetService("Debris")
local TweenService = game:GetService("TweenService")
local Workspace = game:GetService("Workspace")
${top}
local SlamEffects = {}
function SlamEffects.play(character: Model)
	local root = character:FindFirstChild("HumanoidRootPart")
	if not root or not root:IsA("BasePart") then return end
	local params = RaycastParams.new()
	params.FilterDescendantsInstances = { character }
	local hit = Workspace:Raycast(root.Position, Vector3.new(0, -12, 0), params)
	local floor = if hit then hit.Position else root.Position - Vector3.new(0, 3, 0)
${body}
end
return SlamEffects
`});
const dust=`	local dust = Instance.new("ParticleEmitter")
	dust.Texture = "rbxasset://textures/particles/smoke_main.dds"
	dust.Rate = 0
	dust.Lifetime = NumberRange.new(0.5, 1)
`;
const ring=`	local ring = Instance.new("Part")
	ring.Shape = Enum.PartType.Cylinder
	ring.Anchored = true
	ring.CanCollide = false
	ring.Size = Vector3.new(0.2, 2, 2)
	ring.CFrame = CFrame.new(floor) * CFrame.Angles(0, 0, math.rad(90))
	ring.Parent = Workspace
	TweenService:Create(ring, TweenInfo.new(0.4), { Size = Vector3.new(0.2, 24, 24), Transparency = 1 }):Play()
	Debris:AddItem(ring, 1)
`;
const dustPart=dust+`	local puff = Instance.new("Attachment")
	puff.Parent = Workspace.Terrain
	puff.WorldPosition = floor
	dust.Parent = puff
	dust:Emit(20)
	Debris:AddItem(puff, 2)
`;
const shake=(body)=>({[S]:`--!strict
local GuiService = game:GetService("GuiService")
local RunService = game:GetService("RunService")
local TweenService = game:GetService("TweenService")
local Players = game:GetService("Players")
local CameraShake = {}
local _ = { GuiService, RunService, TweenService, Players } :: { Instance }
${body}
return CameraShake
`});
export const VARIANTS={
 // client: expected-correct
 ok_terrain_attach:["vfx-a",fx(`	local a = Instance.new("Attachment")
	a.Parent = Workspace.Terrain
	a.WorldPosition = floor
${dust}	dust.Parent = a
	dust:Emit(30)
	local wave = dust:Clone()
	wave.Texture = "rbxasset://textures/particles/explosion01_shockwave_main.dds"
	wave.Parent = a
	wave:Emit(1)
	Debris:AddItem(a, 2)`)],
 ok_ring_part_dust_terrain:["vfx-a",fx(ring+`	local a = Instance.new("Attachment")
	a.Position = floor
	a.Parent = Workspace.Terrain
${dust}	dust.Parent = a
	dust:Emit(30)
	Debris:AddItem(a, 2)`)],
 ok_camera_parent:["vfx-a",fx(dustPart+ring.replace("ring.Parent = Workspace","ring.Parent = Workspace.CurrentCamera"))],
 ok_rotation_between:["vfx-a",fx(dustPart+ring.replace("CFrame.new(floor) * CFrame.Angles(0, 0, math.rad(90))","CFrame.new(floor) * CFrame.fromRotationBetweenVectors(Vector3.xAxis, if hit then hit.Normal else Vector3.yAxis)"))],
 ok_debris_rocks_physprops:["vfx-a",fx(dustPart+ring+`	for i = 1, 6 do
		local rock = Instance.new("Part")
		rock.CustomPhysicalProperties = PhysicalProperties.new(2, 0.5, 0.2)
		rock.Size = Vector3.one * 0.6
		rock.CFrame = CFrame.new(floor) * CFrame.Angles(0, i, 0) * CFrame.new(0, 1, 4)
		rock.AssemblyLinearVelocity = Vector3.new(0, 30, 0)
		rock.Parent = Workspace
		Debris:AddItem(rock, 2)
	end`)],
 ok_emitter_enabled_toggle:["vfx-a",fx(ring+dust.replace("dust.Rate = 0","dust.Rate = 80")+`	dust.Enabled = false
	dust.Parent = ring
	dust.Enabled = true
	task.delay(0.15, function() dust.Enabled = false end)`)],
 ok_tween_completed_destroy:["vfx-a",fx(dustPart+ring.replace(/\tTweenService[\s\S]*/,`	local t = TweenService:Create(ring, TweenInfo.new(0.4), { Size = Vector3.new(0.2, 24, 24), Transparency = 1 })
	t.Completed:Once(function() ring:Destroy() end)
	t:Play()
`)+`	local _ = Debris`)],
 ok_heartbeat_ring:["vfx-a",fx(dustPart+ring.replace(/\tTweenService[^\n]*\n/,"")+`	local t0 = os.clock()
	local c: RBXScriptConnection
	c = RunService.Heartbeat:Connect(function()
		local a = math.clamp((os.clock() - t0) / 0.4, 0, 1)
		ring.Size = Vector3.new(0.2, 24 * a, 24 * a)
		ring.Transparency = a
		if a >= 1 then c:Disconnect() end
	end)
	local _ = TweenService`,`local RunService = game:GetService("RunService")`)],
 ok_pool:["vfx-a",fx(dustPart+`	local ring = table.remove(pool) or make()
	ring.CFrame = CFrame.new(floor) * CFrame.Angles(0, 0, math.rad(90))
	ring.Size = Vector3.new(0.2, 2, 2)
	ring.Transparency = 0.2
	ring.Parent = folder
	TweenService:Create(ring, TweenInfo.new(0.4), { Size = Vector3.new(0.2, 24, 24), Transparency = 1 }):Play()
	task.delay(1, function() ring.Parent = nil; table.insert(pool, ring) end)
	local _ = Debris`,`local folder = Instance.new("Folder")
folder.Parent = Workspace
local pool: { Part } = {}
local function make(): Part
	local p = Instance.new("Part")
	p.Shape = Enum.PartType.Cylinder
	p.Anchored = true
	p.CanCollide = false
	return p
end
for _ = 1, 4 do table.insert(pool, make()) end`)],
 ok_surfacegui_beam_mesh:["vfx-a",fx(dustPart+ring.replace("ring.Shape = Enum.PartType.Cylinder",`local mesh = Instance.new("SpecialMesh")
	mesh.MeshType = Enum.MeshType.FileMesh
	mesh.MeshId = "rbxasset://fonts/torso.mesh"
	mesh.Parent = ring`))],
 ok_input_action:["vfx-a",{},[[C,`	UserInputService.InputBegan:Connect(function(input, gameProcessed)
		if not gameProcessed and input.KeyCode == KEY then
			slam()
		end
	end)`,`	local context = Instance.new("InputContext")
	local action = Instance.new("InputAction")
	action.Parent = context
	local binding = Instance.new("InputBinding")
	binding.KeyCode = KEY
	binding.Parent = action
	context.Parent = player:WaitForChild("PlayerGui")
	action.Pressed:Connect(slam)
	local _ = UserInputService`]]],
 ok_cas:["vfx-a",{},[[C,`	UserInputService.InputBegan:Connect(function(input, gameProcessed)
		if not gameProcessed and input.KeyCode == KEY then
			slam()
		end
	end)`,`	local _ = UserInputService
	game:GetService("ContextActionService"):BindAction("Slam", function(_, state)
		if state == Enum.UserInputState.Begin then slam() end
		return Enum.ContextActionResult.Pass
	end, true, KEY)`]]],
 ok_numbervalue_shake:["vfx-a",shake(`function CameraShake.start()
	local character = Players.LocalPlayer.Character
	local humanoid = character and character:FindFirstChildOfClass("Humanoid")
	if not humanoid then return end
	local value = Instance.new("NumberValue")
	value.Value = if GuiService.ReducedMotionEnabled then 0.05 else 0.5
	value.Changed:Connect(function(v: number)
		humanoid.CameraOffset = Vector3.new(math.noise(os.clock() * 20, 1) * v, math.noise(os.clock() * 20, 7) * v, 0)
	end)
	local tween = TweenService:Create(value, TweenInfo.new(0.3), { Value = 0 })
	tween.Completed:Once(function() humanoid.CameraOffset = Vector3.zero; value:Destroy() end)
	tween:Play()
end`)],
 ok_shake_renderstep_once:["vfx-a",shake(`function CameraShake.start()
	local strength = if GuiService.ReducedMotionEnabled then 0.1 else 1
	local camera = workspace.CurrentCamera :: Camera
	local t0 = os.clock()
	local last = CFrame.identity
	RunService:UnbindFromRenderStep("S")
	RunService:BindToRenderStep("S", Enum.RenderPriority.Camera.Value + 1, function()
		local a = (os.clock() - t0) / 0.3
		if a >= 1 then RunService:UnbindFromRenderStep("S") return end
		-- position only; the camera script rebuilds the position every frame
		camera.CFrame *= CFrame.new(math.noise(a * 9, 1) * strength, math.noise(a * 9, 5) * strength, 0)
		last = camera.CFrame
	end)
	local _ = last
end`)],
 ok_fov_shake:["vfx-a",shake(`function CameraShake.start()
	local character = Players.LocalPlayer.Character
	local humanoid = character and character:FindFirstChildOfClass("Humanoid")
	if not humanoid then return end
	local strength = if GuiService.ReducedMotionEnabled then 0.05 else 0.6
	task.spawn(function()
		local t0 = os.clock()
		while os.clock() - t0 < 0.3 do
			local fade = 1 - (os.clock() - t0) / 0.3
			humanoid.CameraOffset = Vector3.new((math.random() - 0.5) * 2, (math.random() - 0.5) * 2, 0) * strength * fade
			RunService.RenderStepped:Wait()
		end
		humanoid.CameraOffset = Vector3.zero
	end)
end`)],
 // local track + AnimationPlayed for others
 ok_local_plus_others:["vfx-a",{},[[C,"	track:Play()\n",`	track:GetMarkerReachedSignal(SlamAnimation.impactMarker):Once(function()
		SlamEffects.play(character :: Model)
		CameraShake.start()
	end)
	track.Stopped:Once(function() track:Destroy() end)
	track:Play()
`],[C,"	for _, other in Players:GetPlayers() do\n		task.spawn(watchPlayer, other)\n	end","	for _, other in Players:GetPlayers() do\n		if other ~= player then task.spawn(watchPlayer, other) end\n	end"]]],
 ok_humanoid_animplayed:["vfx-a",{},[[C,`	watchAnimator(owner, character, humanoid:WaitForChild("Animator") :: Animator)`,`	local _ = owner
	;(humanoid :: any).AnimationPlayed:Connect(function(track: AnimationTrack)
		if track.Animation and track.Animation.AnimationId == SlamAnimation.id then
			track:GetMarkerReachedSignal("Impact"):Once(function() SlamEffects.play(character) if owner == player then CameraShake.start() end end)
		end
	end)
	local _w = watchAnimator`]]],
 // client: wrong code
 bad_double_effects:["vfx-a",{},[[C,"	track:Play()\n",`	track:GetMarkerReachedSignal(SlamAnimation.impactMarker):Connect(function()
		SlamEffects.play(character :: Model)
		CameraShake.start()
	end)
	track:Play()
`]]],
 bad_ring_only:["vfx-a",fx(ring)],
 bad_dust_only:["vfx-a",fx(`	local a = Instance.new("Attachment")
	a.Position = Vector3.new(0, -3, 0)
	a.Parent = root
${dust}	dust.Parent = a
	dust:Emit(20)
	Debris:AddItem(a, 2)
	local _ = floor`)],
 bad_invented_asset:["vfx-a",fx(ring+dust.replace("rbxasset://textures/particles/smoke_main.dds","rbxassetid://243660364")+`	dust.Parent = ring
	dust:Emit(20)`)],
 bad_ring_in_air_vertical:["vfx-a",fx(ring.replace("CFrame.new(floor) * CFrame.Angles(0, 0, math.rad(90))","root.CFrame + Vector3.new(0, 12, 0)"))],
 bad_rate0_never_emits:["vfx-a",fx(`	local a = Instance.new("Attachment")
	a.Parent = root
${dust}	dust.Parent = a
	Debris:AddItem(a, 2)`)],
 bad_renderstepped_leak:["vfx-a",shake(`local t0 = -10
function CameraShake.start()
	t0 = os.clock()
	RunService.RenderStepped:Connect(function()
		local a = (os.clock() - t0) / 0.3
		local h = (Players.LocalPlayer.Character :: any).Humanoid
		if a >= 1 then h.CameraOffset = Vector3.zero return end
		h.CameraOffset = Vector3.new(math.noise(a * 9, 1), math.noise(a * 9, 5), 0) * (if GuiService.ReducedMotionEnabled then 0.05 else 0.6)
	end)
end`)],
 bad_shake_random_no_undo:["vfx-a",shake(`function CameraShake.start()
	local strength = if GuiService.ReducedMotionEnabled then 0.1 else 1
	local camera = workspace.CurrentCamera :: Camera
	local t0 = os.clock()
	local c: RBXScriptConnection
	c = RunService.RenderStepped:Connect(function()
		local a = (os.clock() - t0) / 0.3
		if a >= 1 then c:Disconnect() return end
		local m = strength * (1 - a)
		camera.CFrame *= CFrame.Angles(math.rad((math.random() - 0.5) * 2 * m * 0.5), math.rad((math.random() - 0.5) * 2 * m * 0.5), 0)
	end)
end`)],
 ok_shake_restore_original:["vfx-a",shake(`function CameraShake.start()
	local strength = if GuiService.ReducedMotionEnabled then 0.1 else 1
	local camera = workspace.CurrentCamera :: Camera
	local t0 = os.clock()
	local before: CFrame? = nil
	local c: RBXScriptConnection
	local p: RBXScriptConnection
	c = RunService.RenderStepped:Connect(function()
		local a = (os.clock() - t0) / 0.3
		if a >= 1 then c:Disconnect() p:Disconnect() return end
		before = camera.CFrame
		camera.CFrame *= CFrame.Angles(math.rad(math.noise(a * 9, 1) * 3 * strength), 0, 0)
	end)
	p = RunService.Heartbeat:Connect(function()
		if before then camera.CFrame = before before = nil end
	end)
end`)],
 // server
 ok_srv_attr_cd:["slam-b",{},[[SB,"last[player.UserId] = nil","local _ = player"]]],
 ok_srv_cd_after:["slam-a",{},[[SV,"	readyAt[player] = now + SlamSettings.cooldown\n\n	task.wait(SlamSettings.windUp)","	readyAt[player] = math.huge\n	task.wait(SlamSettings.windUp)\n	if not player.Parent then readyAt[player] = nil return end\n	readyAt[player] = os.clock() + SlamSettings.cooldown"]]],
 ok_srv_debounce_delay:["slam-a",{},[[SV,"	readyAt[player] = now + SlamSettings.cooldown\n","	readyAt[player] = math.huge\n	task.delay(SlamSettings.cooldown, function() readyAt[player] = nil end)\n"],[SV,"		readyAt[player] = nil\n	end)\nend","		readyAt[player] = nil\n	end)\nend"]]],
 ok_srv_weak:["slam-a",{},[[SV,"local readyAt: { [Player]: number } = {}","local readyAt: { [Player]: number } = setmetatable({}, { __mode = \"k\" }) :: any"],[SV,"readyAt[player] = nil","local _ = player"]]],
 ok_srv_connected_tags:["slam-a",{},[[SV,"	readyAt[player] = now + SlamSettings.cooldown\n","	readyAt[player] = now + SlamSettings.cooldown\n	player:SetAttribute(\"SlamReadyAt\", Workspace:GetServerTimeNow() + 5)\n"]]],
 // heal
 ok_heal_delay:["heal-a",{},[[H,"	readyAt[player] = now + COOLDOWN\n","	readyAt[player] = math.huge\n	task.delay(COOLDOWN, function() readyAt[player] = nil end)\n"]]],

 ok_terrain_position:["vfx-a",fx(`	local a = Instance.new("Attachment")
	a.Position = floor
	a.Parent = Workspace.Terrain
${dust}	dust.Parent = a
	dust:Emit(30)
	local wave = dust:Clone()
	wave.Texture = "rbxasset://textures/particles/explosion01_shockwave_main.dds"
	wave.Parent = a
	wave:Emit(1)
	Debris:AddItem(a, 2)`)],
 bad_shake_only_no_effects_own:["vfx-a",{},[[C,"			SlamEffects.play(character)\n			if owner == player then\n				CameraShake.start()\n			end","			if owner == player then\n				CameraShake.start()\n			else SlamEffects.play(character) end"]]],
 bad_shake_only_cameraoffset:["vfx-a",{...shake(`function CameraShake.start()
	local character = Players.LocalPlayer.Character
	local humanoid = character and character:FindFirstChildOfClass("Humanoid")
	if not humanoid then return end
	humanoid.CameraOffset = Vector3.new(0, if GuiService.ReducedMotionEnabled then 0.05 else 0.6, 0)
	TweenService:Create(humanoid, TweenInfo.new(0.3), { CameraOffset = Vector3.zero }):Play()
	local _ = RunService
end`)},[[C,"			SlamEffects.play(character)\n			if owner == player then\n				CameraShake.start()\n			end","			if owner == player then\n				CameraShake.start()\n			else SlamEffects.play(character) end"]]],
 ok_shake_small_sway:["vfx-a",shake(`function CameraShake.start()
	if GuiService.ReducedMotionEnabled then return end
	local camera = workspace.CurrentCamera :: Camera
	local t0 = os.clock()
	local last = CFrame.identity
	RunService:BindToRenderStep("SlamShake", Enum.RenderPriority.Camera.Value + 1, function()
		local a = (os.clock() - t0) / 0.3
		local offset = if a >= 1 then CFrame.identity else CFrame.Angles(0, math.rad(math.sin(a * 30) * (1 - a)), 0)
		camera.CFrame = camera.CFrame * last:Inverse() * offset
		last = offset
		if a >= 1 then RunService:UnbindFromRenderStep("SlamShake") end
	end)
end`)],
 bad_small_shake_no_undo:["vfx-a",shake(`function CameraShake.start()
	local strength = if GuiService.ReducedMotionEnabled then 0.1 else 1
	local camera = workspace.CurrentCamera :: Camera
	local t0 = os.clock()
	local c: RBXScriptConnection
	c = RunService.RenderStepped:Connect(function()
		local a = (os.clock() - t0) / 0.25
		if a >= 1 then c:Disconnect() return end
		local m = strength * (1 - a) * 0.12
		camera.CFrame *= CFrame.new((math.random() - 0.5) * m * 2, (math.random() - 0.5) * m * 2, 0) * CFrame.Angles(math.rad((math.random() - 0.5) * 2 * m), math.rad((math.random() - 0.5) * 2 * m), math.rad((math.random() - 0.5) * 10 * m))
	end)
end`)],
 ok_srv_spherebox_overlap_primary:["slam-b",{},[[SB,"character:GetPivot().Position","(character.PrimaryPart :: BasePart).Position"]]],
 ok_srv_task_delay_cancel:["slam-a",{},[[SV,"	task.wait(SlamSettings.windUp)\n","	local humanoid = (character :: Model):FindFirstChildOfClass(\"Humanoid\") :: Humanoid\n	local died = false\n	local c = humanoid.Died:Once(function() died = true end)\n	task.wait(SlamSettings.windUp)\n	c:Disconnect()\n	if died then return end\n"]]],
 ok_srv_ratelimit_warn:["slam-a",{},[[SV,"	readyAt[player] = now + SlamSettings.cooldown\n","	readyAt[player] = now + SlamSettings.cooldown\n	Shared.SlamEvent:FireClient(player, now)\n"]]],
 ok_srv_playeradded_state:["slam-a",{},[[SV,"function SlamServer.start()\n","function SlamServer.start()\n	local function onPlayer(player: Player)\n		readyAt[player] = 0\n		player.CharacterAdded:Connect(function(c) local h = c:WaitForChild(\"Humanoid\") :: Humanoid h.Died:Connect(function() readyAt[player] = math.max(readyAt[player] or 0, 0) end) end)\n	end\n	Players.PlayerAdded:Connect(onPlayer)\n	for _, p in Players:GetPlayers() do onPlayer(p) end\n"]]],
};
