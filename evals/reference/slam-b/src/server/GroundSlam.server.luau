--!strict

local Players = game:GetService("Players")
local RunService = game:GetService("RunService")

local RADIUS, DAMAGE, COOLDOWN, DELAY = 12, 30, 5, 0.5

local event = game:GetService("ReplicatedStorage"):WaitForChild("Shared"):WaitForChild("SlamEvent") :: RemoteEvent
local dummies = workspace:WaitForChild("Dummies")
local last: { [number]: number } = {}

local overlap = OverlapParams.new()
overlap.FilterType = Enum.RaycastFilterType.Include
overlap.FilterDescendantsInstances = { dummies }

event.OnServerEvent:Connect(function(player: Player, ...)
	if select("#", ...) > 0 and RunService:IsStudio() then
		warn("SlamEvent takes no arguments")
	end
	local character = player.Character
	local humanoid = character and character:FindFirstChildWhichIsA("Humanoid")
	if not character or not humanoid or humanoid:GetState() == Enum.HumanoidStateType.Dead or humanoid.Health <= 0 then
		return
	end
	local now = workspace:GetServerTimeNow()
	local before = last[player.UserId]
	if before and now - before < COOLDOWN then
		return
	end
	last[player.UserId] = now

	task.delay(DELAY, function()
		if humanoid.Health <= 0 or not character:IsDescendantOf(workspace) then
			return
		end
		local center = character:GetPivot().Position
		local hit: { [Humanoid]: true } = {}
		for _, part in workspace:GetPartBoundsInRadius(center, RADIUS, overlap) do
			local model = part:FindFirstAncestorOfClass("Model")
			local target = model and model:FindFirstChildOfClass("Humanoid")
			if target and not hit[target] then
				hit[target] = true
				target:TakeDamage(DAMAGE)
			end
		end
	end)
end)

Players.PlayerRemoving:Connect(function(player)
	last[player.UserId] = nil
end)
