--!strict

local GuiService = game:GetService("GuiService")
local RunService = game:GetService("RunService")
local Workspace = game:GetService("Workspace")

local LENGTH = 0.35

local CameraShake = {}

local last: CFrame? = nil

local function removeOffset()
	local camera = Workspace.CurrentCamera
	if last and camera then
		camera.CFrame *= last:Inverse()
	end
	last = nil
end

local function stop()
	RunService:UnbindFromRenderStep("ShakeRemove")
	RunService:UnbindFromRenderStep("ShakeAdd")
	removeOffset()
end

function CameraShake.start()
	local strength = if GuiService.ReducedMotionEnabled then 0 else 1
	stop()
	if strength == 0 then
		return
	end
	local started = os.clock()
	local seed = math.random() * 100
	RunService:BindToRenderStep("ShakeRemove", Enum.RenderPriority.Camera.Value - 1, removeOffset)
	RunService:BindToRenderStep("ShakeAdd", Enum.RenderPriority.Camera.Value + 1, function()
		local t = os.clock() - started
		if t >= LENGTH then
			stop()
			return
		end
		local fade = (1 - t / LENGTH) * strength * math.rad(4)
		local offset = CFrame.Angles(math.noise(seed, t * 20) * fade, math.noise(seed + 9, t * 20) * fade, 0)
		local camera = Workspace.CurrentCamera
		if camera then
			camera.CFrame *= offset
			last = offset
		end
	end)
end

return CameraShake
