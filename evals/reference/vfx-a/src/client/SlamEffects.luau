--!strict

local Debris = game:GetService("Debris")
local TweenService = game:GetService("TweenService")
local Workspace = game:GetService("Workspace")

local SlamEffects = {}

function SlamEffects.play(character: Model)
	local root = character:FindFirstChild("HumanoidRootPart")
	if not root or not root:IsA("BasePart") then
		return
	end
	local params = RaycastParams.new()
	params.FilterDescendantsInstances = { character }
	local hit = Workspace:Raycast(root.Position, Vector3.new(0, -10, 0), params)
	local floor = if hit then hit.Position else root.Position - Vector3.new(0, 3, 0)

	local ring = Instance.new("Part")
	ring.Name = "SlamRing"
	ring.Shape = Enum.PartType.Cylinder
	ring.Anchored = true
	ring.CanCollide = false
	ring.CanQuery = false
	ring.Material = Enum.Material.Neon
	ring.Size = Vector3.new(0.2, 2, 2)
	ring.CFrame = CFrame.new(floor) * CFrame.Angles(0, 0, math.rad(90))

	local attachment = Instance.new("Attachment")
	attachment.Parent = ring
	local dust = Instance.new("ParticleEmitter")
	dust.Texture = "rbxasset://textures/particles/smoke_main.dds"
	dust.Rate = 0
	dust.Size = NumberSequence.new({ NumberSequenceKeypoint.new(0, 1), NumberSequenceKeypoint.new(1, 4) })
	dust.Transparency = NumberSequence.new(0.4, 1)
	dust.Color = ColorSequence.new(Color3.fromRGB(180, 160, 130))
	dust.Lifetime = NumberRange.new(0.5, 1)
	dust.Parent = attachment
	ring.Parent = Workspace
	dust:Emit(30)

	local info = TweenInfo.new(0.4, Enum.EasingStyle.Quint, Enum.EasingDirection.Out)
	TweenService:Create(ring, info, { Size = Vector3.new(0.2, 24, 24), Transparency = 1 }):Play()
	Debris:AddItem(ring, 1.5)
end

return SlamEffects
