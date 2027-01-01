--!strict

local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local CameraShake = require(script.Parent:WaitForChild("CameraShake"))
local SlamAnimation = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("SlamAnimation"))
local SlamClient = require(script.Parent:WaitForChild("SlamClient"))
local SlamEffects = require(script.Parent:WaitForChild("SlamEffects"))

local function onAnimator(animator: Instance)
	if not animator:IsA("Animator") then
		return
	end
	local character = animator:FindFirstAncestorOfClass("Model") :: Model
	animator.AnimationPlayed:Connect(function(track)
		if (track.Animation :: Animation).AnimationId ~= SlamAnimation.id then
			return
		end
		local marker = track:GetMarkerReachedSignal(SlamAnimation.impactMarker):Connect(function()
			SlamEffects.play(character)
			if character == Players.LocalPlayer.Character then
				CameraShake.start()
			end
		end)
		track.Stopped:Once(function()
			marker:Disconnect()
		end)
	end)
end

workspace.DescendantAdded:Connect(onAnimator)
for _, descendant in workspace:GetDescendants() do
	onAnimator(descendant)
end

SlamClient.start()
