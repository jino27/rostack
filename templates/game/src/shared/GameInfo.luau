--!strict
-- Facts about this game that both the server and the client use.

local GameInfo = {
	name = "my-game",
}

function GameInfo.startMessage(side: "server" | "client"): string
	return `[{GameInfo.name}] {side} started`
end

return GameInfo
