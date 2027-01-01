--!strict
-- The ground slam.

local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Workspace = game:GetService("Workspace")

local Shared = ReplicatedStorage.Shared
local SlamSettings = require(Shared.SlamSettings)
local slamEvent = Shared.SlamEvent

local SlamServer = {}

local lastSlam: { [Player]: number } = {}

local function isAlive(character: Model?): boolean
	local humanoid = character and character:FindFirstChildOfClass("Humanoid")
	return humanoid ~= nil and humanoid.Health > 0
end

-- Strongest at the center, weakest at the edge.
local function damageAt(distance: number): number
	local closeness = math.clamp(distance / SlamSettings.radius, 0, 1)
	return SlamSettings.edgeDamage
		+ (SlamSettings.damage - SlamSettings.edgeDamage) * closeness
end

local function hurt(humanoid: Humanoid, amount: number)
	humanoid.Health = math.clamp(humanoid.Health - amount, 0, 100)
end

local function hitDummies(origin: Vector3)
	local params = OverlapParams.new()
	params.FilterType = Enum.RaycastFilterType.Include
	params.FilterDescendantsInstances = { Workspace.Dummies }
	for _, part in Workspace:GetPartBoundsInRadius(origin, SlamSettings.radius, params) do
		local model = part:FindFirstAncestorOfClass("Model")
		local humanoid = model and model:FindFirstChildOfClass("Humanoid")
		if humanoid then
			hurt(humanoid, damageAt((part.Position - origin).Magnitude))
		end
	end
end

local function onSlam(player: Player, position: Vector3)
	local character = player.Character
	if not isAlive(character) then
		return
	end
	local previous = lastSlam[player]
	if previous and os.clock() - previous < SlamSettings.cooldown then
		return
	end

	task.wait(SlamSettings.windUp)

	-- The player may have died or left while winding up.
	if not player.Parent or player.Character ~= character or not isAlive(character) then
		return
	end
	lastSlam[player] = os.clock()
	hitDummies(position)
	slamEvent:FireAllClients(player, position)
end

function SlamServer.start()
	slamEvent.OnServerEvent:Connect(onSlam)
	Players.PlayerRemoving:Connect(function(player)
		lastSlam[player] = nil
	end)
end

return SlamServer
