export default function TabArtwork({ source, icon: Icon }) {
    return (
        <span className="detail-tab-art" aria-hidden="true">
            <Icon size={16} strokeWidth={1.65} />
            {source && (
                <img key={source} src={source} alt="" loading="lazy" decoding="async" onError={(event) => {
                    event.currentTarget.hidden = true;
                }} />
            )}
        </span>
    );
}
