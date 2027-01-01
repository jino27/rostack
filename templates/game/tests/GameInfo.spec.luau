--!strict
-- Runs in the plain Luau command-line tool, outside Roblox.

local GameInfo = require("../src/shared/GameInfo")

local serverMessage = GameInfo.startMessage("server")
assert(serverMessage == `[{GameInfo.name}] server started`, serverMessage)

local clientMessage = GameInfo.startMessage("client")
assert(clientMessage == `[{GameInfo.name}] client started`, clientMessage)
