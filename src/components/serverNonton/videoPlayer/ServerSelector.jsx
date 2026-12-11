import { ChevronDown, LoaderCircle } from "lucide-react";

export default function ServerSelector({ availableServers, selectedServer, pendingServerId, serverLoading, handleServerClick }) {
    const groups = availableServers.filter(({ serverList }) => serverList?.length);
    const choice = String(pendingServerId ?? selectedServer?.serverId ?? "");

    if (!groups.length) return null;

    function selectServer(event) {
        const id = event.target.value;
        const group = groups.find(({ serverList }) => serverList.some((server) => String(server.serverId) === id));
        const server = group?.serverList.find((item) => String(item.serverId) === id);
        if (server) handleServerClick(server.serverId, group.resolution, server.title);
    }

    return (
        <div className="watch-server-selector">
            <label htmlFor="watch-playback-server">Server pemutaran</label>
            <span className="watch-server-input">
                <select id="watch-playback-server" value={choice} disabled={serverLoading} onChange={selectServer}>
                    <option value="" disabled>{serverLoading ? "Memuat server…" : "Pilih server"}</option>
                    {groups.map(({ resolution, serverList }) => (
                        <optgroup key={resolution} label={resolution === "unknown" ? "Resolusi tidak tercantum" : resolution}>
                            {serverList.map(({ serverId, title }) => (
                                <option key={serverId} value={serverId}>
                                    {title}{resolution && resolution !== "unknown" ? ` · ${resolution}` : ""}
                                </option>
                            ))}
                        </optgroup>
                    ))}
                </select>
                {serverLoading
                    ? <LoaderCircle className="watch-player-spinner" size={16} aria-hidden="true" />
                    : <ChevronDown size={16} aria-hidden="true" />}
            </span>
        </div>
    );
}
