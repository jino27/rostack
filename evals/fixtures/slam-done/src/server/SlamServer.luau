--!strict
-- The ground slam. The client only asks; everything is decided here.

local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Workspace = game:GetService("Workspace")

local Shared = ReplicatedStorage.Shared
local SlamSettings = require(Shared.SlamSettings)

local SlamServer = {}

local readyAt: { [Player]: number } = {}

local function livingRoot(character: Model?): BasePart?
	local humanoid = character and character:FindFirstChildOfClass("Humanoid")
	local root = character and character:FindFirstChild("HumanoidRootPart")
	if humanoid and humanoid.Health > 0 and root and root:IsA("BasePart") then
		return root
	end
	return nil
end

local function hitDummies(origin: Vector3)
	for _, dummy in Workspace.Dummies:GetChildren() do
		local root = dummy:IsA("Model") and livingRoot(dummy)
		local humanoid = dummy:FindFirstChildOfClass("Humanoid")
		if root and humanoid and (root.Position - origin).Magnitude <= SlamSettings.radius then
			humanoid:TakeDamage(SlamSettings.damage)
		end
	end
end

local function onSlam(player: Player)
	local now = os.clock()
	local character = player.Character
	if not livingRoot(character) or now < (readyAt[player] or 0) then
		return
	end
	readyAt[player] = now + SlamSettings.cooldown

	task.wait(SlamSettings.windUp)
	local root = livingRoot(character)
	if root then
		hitDummies(root.Position)
	end
end

function SlamServer.start()
	Shared.SlamEvent.OnServerEvent:Connect(onSlam)
	Players.PlayerRemoving:Connect(function(player)
		readyAt[player] = nil
	end)
end

return SlamServer
