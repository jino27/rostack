--!strict
-- Plays the slam when the player presses F.

local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local UserInputService = game:GetService("UserInputService")

local Shared = ReplicatedStorage:WaitForChild("Shared")
local SlamAnimation = require(Shared:WaitForChild("SlamAnimation"))
local SlamSettings = require(Shared:WaitForChild("SlamSettings"))
local slamEvent = Shared:WaitForChild("SlamEvent") :: RemoteEvent

local KEY = Enum.KeyCode.F

local SlamClient = {}

local player = Players.LocalPlayer
local lastSlam = -math.huge

local animation = Instance.new("Animation")
animation.AnimationId = SlamAnimation.id

local function slam()
	local character = player.Character
	local humanoid = character and character:FindFirstChildOfClass("Humanoid")
	local animator = humanoid and humanoid:FindFirstChildOfClass("Animator")
	if not humanoid or humanoid.Health <= 0 or not animator then
		return
	end
	if os.clock() - lastSlam < SlamSettings.cooldown then
		return
	end
	lastSlam = os.clock()

	local track = animator:LoadAnimation(animation)
	track:Play()
	slamEvent:FireServer()
	-- TODO: effects and camera shake.
end

function SlamClient.start()
	UserInputService.InputBegan:Connect(function(input, gameProcessed)
		if not gameProcessed and input.KeyCode == KEY then
			slam()
		end
	end)
end

return SlamClient
