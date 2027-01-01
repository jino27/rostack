--!strict

local Players = game:GetService("Players")

local event = game.ReplicatedStorage.Shared.HealEvent

event.OnServerEvent:Connect(function(player: Player)
	local character = player.Character
	local humanoid = character and character:FindFirstChild("Humanoid") :: Humanoid?
	if not character or not humanoid or humanoid.Health <= 0 then
		return
	end
	local used = player:GetAttribute("HealedAt")
	if type(used) == "number" and time() - used < 8 then
		return
	end
	player:SetAttribute("HealedAt", time())

	local healed = {}
	for _, part in workspace:GetPartBoundsInRadius(character:GetPivot().Position, 15) do
		local model = part:FindFirstAncestorOfClass("Model")
		local target = model and Players:GetPlayerFromCharacter(model)
		if not model or not target or healed[target] then
			continue
		end
		healed[target] = true
		local theirs = model:FindFirstChildOfClass("Humanoid")
		if theirs and theirs.Health > 0 then
			theirs.Health += 25
		end
	end
end)
