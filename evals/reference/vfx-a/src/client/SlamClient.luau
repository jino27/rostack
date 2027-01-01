--!strict
-- Plays the slam when the player presses F.

local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local UserInputService = game:GetService("UserInputService")

local CameraShake = require(script.Parent:WaitForChild("CameraShake"))
local SlamEffects = require(script.Parent:WaitForChild("SlamEffects"))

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
end

local function watchAnimator(owner: Player, character: Model, animator: Animator)
	local watched: { [AnimationTrack]: boolean } = {}
	animator.AnimationPlayed:Connect(function(track)
		local played = track.Animation
		if watched[track] or not played or played.AnimationId ~= SlamAnimation.id then
			return
		end
		watched[track] = true
		track:GetMarkerReachedSignal(SlamAnimation.impactMarker):Connect(function()
			SlamEffects.play(character)
			if owner == player then
				CameraShake.start()
			end
		end)
	end)
end

local function watchCharacter(owner: Player, character: Model)
	local humanoid = character:WaitForChild("Humanoid")
	watchAnimator(owner, character, humanoid:WaitForChild("Animator") :: Animator)
end

local function watchPlayer(owner: Player)
	owner.CharacterAdded:Connect(function(character)
		watchCharacter(owner, character)
	end)
	if owner.Character then
		watchCharacter(owner, owner.Character)
	end
end

function SlamClient.start()
	Players.PlayerAdded:Connect(watchPlayer)
	for _, other in Players:GetPlayers() do
		task.spawn(watchPlayer, other)
	end
	UserInputService.InputBegan:Connect(function(input, gameProcessed)
		if not gameProcessed and input.KeyCode == KEY then
			slam()
		end
	end)
end

return SlamClient
