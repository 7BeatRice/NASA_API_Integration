import { useState, useEffect } from "react";
import "./App.css";

const API_KEY = import.meta.env.VITE_HARVARD_API_KEY;

function App() {
  const [art, setArt] = useState(null);
  const [banList, setBanList] = useState([]);
  const [loading, setLoading] = useState(false);

  // 🔀 Random page generator (Harvard dataset has thousands of pages)
  const getRandomPage = () => Math.floor(Math.random() * 100) + 1;

  const fetchArt = async () => {
    setLoading(true);
    try {
      const page = getRandomPage();
      const res = await fetch(
        `https://api.harvardartmuseums.org/object?apikey=${API_KEY}&hasimage=1&size=20&page=${page}&fields=title,dated,century,culture,people,primaryimageurl`
      );

      const data = await res.json();
      if (!data.records) throw new Error("Invalid API response");

      // 🧹 Filter out banned attributes
      const filtered = data.records.filter((item) => {
        const artist = item.people ? item.people[0]?.name : "";
        const culture = item.culture || "";
        const dated = item.dated || "";
        const century = item.century || "";
        return (
          !banList.includes(artist) &&
          !banList.includes(culture) &&
          !banList.includes(dated) &&
          !banList.includes(century)
        );
      });

      // 🎲 Randomly pick one artwork
      if (filtered.length > 0) {
        const randomArt = filtered[Math.floor(Math.random() * filtered.length)];
        setArt(randomArt);
      } else {
        setArt(null);
      }
    } catch (err) {
      console.error("Error fetching Harvard Art Museums data:", err);
      setArt(null);
    }
    setLoading(false);
  };

  const toggleBan = (term) => {
    setBanList((prev) =>
      prev.includes(term) ? prev.filter((t) => t !== term) : [...prev, term]
    );
  };

  useEffect(() => {
    fetchArt(); // Fetch first artwork on load
  }, []);

  return (
    <div className="app">
      <h1>🖼️ Discover Art</h1>

      <button onClick={fetchArt} className="discover-btn">
        Discover New Artwork 🎨
      </button>

      {loading && <p>Loading...</p>}

      {art ? (
        <div className="photo-card">
          {art.primaryimageurl ? (
            <img src={art.primaryimageurl} alt={art.title} className="mars-img" />
          ) : (
            <p>No image available</p>
          )}

          <h3>{art.title || "Untitled"}</h3>

          <div className="attributes">
            <button
              className={banList.includes(art.dated || "Unknown") ? "banned" : ""}
              onClick={() => toggleBan(art.dated || "Unknown")}
            >
              Date: {art.dated || "Unknown"}
            </button>

            <button
              className={banList.includes(art.century || "Unknown") ? "banned" : ""}
              onClick={() => toggleBan(art.century || "Unknown")}
            >
              Century: {art.century || "Unknown"}
            </button>

            <button
              className={banList.includes(art.culture || "Unknown") ? "banned" : ""}
              onClick={() => toggleBan(art.culture || "Unknown")}
            >
              Culture: {art.culture || "Unknown"}
            </button>

            {art.people && art.people.length > 0 && (
              <button
                className={banList.includes(art.people[0].name) ? "banned" : ""}
                onClick={() => toggleBan(art.people[0].name)}
              >
                Artist: {art.people[0].name}
              </button>
            )}
          </div>
        </div>
      ) : (
        !loading && <p>No artworks found (maybe all banned!)</p>
      )}

      <div className="ban-list">
        <h3>🚫 Ban List</h3>
        {banList.length === 0 ? (
          <p>Nothing banned yet</p>
        ) : (
          banList.map((b, i) => (
            <span key={i} className="banned-item" onClick={() => toggleBan(b)}>
              {b} ❌
            </span>
          ))
        )}
      </div>
    </div>
  );
}

export default App;
