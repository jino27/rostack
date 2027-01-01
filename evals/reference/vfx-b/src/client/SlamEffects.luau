--!strict

local SlamEffects = {}

local function makeEmitter(texture: string, size: number): ParticleEmitter
	local emitter = Instance.new("ParticleEmitter")
	emitter.Texture = texture
	emitter.Enabled = false
	emitter.Size = NumberSequence.new(1, size)
	emitter.Lifetime = NumberRange.new(0.4, 0.7)
	return emitter
end

function SlamEffects.play(character: Model)
	local root = character:FindFirstChild("HumanoidRootPart") :: BasePart?
	if not root then
		return
	end
	local found = root:FindFirstChild("SlamFeet")
	local feet: Attachment
	if found and found:IsA("Attachment") then
		feet = found
	else
		feet = Instance.new("Attachment")
		feet.Name = "SlamFeet"
		feet.Position = Vector3.new(0, -2.9, 0)
		makeEmitter("rbxasset://textures/particles/smoke_main.dds", 4).Parent = feet
		makeEmitter("rbxasset://textures/particles/explosion01_shockwave_main.dds", 24).Parent = feet
		feet.Parent = root
	end
	for _, emitter in feet:GetChildren() do
		if emitter:IsA("ParticleEmitter") then
			emitter:Emit(12)
		end
	end
end

return SlamEffects
