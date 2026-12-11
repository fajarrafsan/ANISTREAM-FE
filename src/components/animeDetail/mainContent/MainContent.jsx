import EpisodeDirectory from "./episodeDirectory/EpisodeDirectory";
import InfoGrid from "./InfoGrid";
import AnimeRating from "./AnimeRating";
import { getAnimeId } from "../../../utils/animeDetailUtils";

export default function MainContent({ anime }) {
    return (
        <div className="detail-columns">
            <EpisodeDirectory episodes={anime.episodes} />
            <InfoGrid anime={anime} />
            <AnimeRating animeId={getAnimeId(anime)} />
        </div>
    );
}
