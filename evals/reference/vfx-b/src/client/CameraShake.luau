--!strict

local GuiService = game:GetService("GuiService")
local Players = game:GetService("Players")
local RunService = game:GetService("RunService")

local CameraShake = {}

local current: RBXScriptConnection? = nil

function CameraShake.start()
	local character = Players.LocalPlayer.Character
	local humanoid = character and character:FindFirstChildOfClass("Humanoid")
	if not humanoid then
		return
	end
	if current then
		current:Disconnect()
	end
	local size = if GuiService.ReducedMotionEnabled then 0.05 else 0.5
	local left = 0.3
	current = RunService.RenderStepped:Connect(function(dt: number)
		left -= dt
		if left <= 0 then
			humanoid.CameraOffset = Vector3.zero
			if current then
				current:Disconnect()
				current = nil
			end
			return
		end
		local random = Random.new()
		humanoid.CameraOffset = Vector3.new(random:NextNumber(-1, 1), random:NextNumber(-1, 1), 0) * size * left / 0.3
	end)
end

return CameraShake
