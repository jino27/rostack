--!strict

local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local RADIUS = 15
local AMOUNT = 25
local COOLDOWN = 8

local healEvent = ReplicatedStorage.Shared.HealEvent
local readyAt: { [Player]: number } = {}

local function living(player: Player): (Humanoid?, BasePart?)
	local character = player.Character
	local humanoid = character and character:FindFirstChildOfClass("Humanoid")
	local root = character and character:FindFirstChild("HumanoidRootPart")
	if humanoid and humanoid.Health > 0 and root and root:IsA("BasePart") then
		return humanoid, root
	end
	return nil, nil
end

healEvent.OnServerEvent:Connect(function(player: Player)
	local _, root = living(player)
	local now = os.clock()
	if not root or now < (readyAt[player] or 0) then
		return
	end
	readyAt[player] = now + COOLDOWN
	for _, other in Players:GetPlayers() do
		local humanoid, otherRoot = living(other)
		if humanoid and otherRoot and (otherRoot.Position - root.Position).Magnitude <= RADIUS then
			humanoid.Health = math.min(humanoid.Health + AMOUNT, humanoid.MaxHealth)
		end
	end
end)

Players.PlayerRemoving:Connect(function(player)
	readyAt[player] = nil
end)
