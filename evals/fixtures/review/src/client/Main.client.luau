--!strict

local Players = game:GetService("Players")

local SlamClient = require(script.Parent:WaitForChild("SlamClient"))

local gui = Instance.new("ScreenGui")
gui.ResetOnSpawn = false
local label = Instance.new("TextLabel")
label.AnchorPoint = Vector2.new(0.5, 1)
label.Position = UDim2.new(0.5, 0, 1, -24)
label.Size = UDim2.fromOffset(120, 40)
label.Parent = gui
gui.Parent = Players.LocalPlayer:WaitForChild("PlayerGui")

SlamClient.start(label)
