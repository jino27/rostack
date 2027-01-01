--!strict
-- Asks for a slam when the player presses F, shows a ring for every slam, and shows the cooldown.

local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local RunService = game:GetService("RunService")
local TweenService = game:GetService("TweenService")
local UserInputService = game:GetService("UserInputService")
local Workspace = game:GetService("Workspace")

local Shared = ReplicatedStorage:WaitForChild("Shared")
local SlamSettings = require(Shared:WaitForChild("SlamSettings"))
local slamEvent = Shared:WaitForChild("SlamEvent") :: RemoteEvent

local RING_TIME = 0.4

local SlamClient = {}

local player = Players.LocalPlayer
local humanoid: Humanoid? = nil
local readyAt = 0

local function showRing(position: Vector3)
	local ring = Instance.new("Part")
	ring.Shape = Enum.PartType.Cylinder
	ring.Anchored = true
	ring.CanCollide = false
	ring.CanQuery = false
	ring.Material = Enum.Material.Neon
	ring.Size = Vector3.new(0.2, 1, 1)
	ring.CFrame = CFrame.new(position) * CFrame.Angles(0, 0, math.rad(90))
	ring.Parent = Workspace

	local width = SlamSettings.radius * 2
	TweenService:Create(ring, TweenInfo.new(RING_TIME), {
		Size = Vector3.new(0.2, width, width),
		Transparency = 1,
	}):Play()
end

local function watchCharacter(character: Model)
	humanoid = character:WaitForChild("Humanoid") :: Humanoid
end

local function requestSlam()
	local character = player.Character
	local root = character and character:FindFirstChild("HumanoidRootPart")
	if not humanoid or humanoid.Health <= 0 or not root or not root:IsA("BasePart") then
		return
	end
	if os.clock() < readyAt then
		return
	end
	-- Shown at once. The server keeps its own count.
	readyAt = os.clock() + 3
	slamEvent:FireServer(root.Position)
end

function SlamClient.start(label: TextLabel)
	player.CharacterAdded:Connect(watchCharacter)
	slamEvent.OnClientEvent:Connect(function(_slammer: Player, position: Vector3)
		showRing(position)
	end)
	UserInputService.InputBegan:Connect(function(input, gameProcessed)
		if not gameProcessed and input.KeyCode == Enum.KeyCode.F then
			requestSlam()
		end
	end)
	-- One connection for the whole session.
	RunService.RenderStepped:Connect(function()
		local left = math.max(0, readyAt - os.clock())
		label.Text = if left > 0 then string.format("%.1f", left) else "Slam [F]"
	end)
end

return SlamClient
