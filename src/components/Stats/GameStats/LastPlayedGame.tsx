import { useEffect, useState } from "react";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

const fallbackGames = [{ name: "Replicube" }, { name: "Blasphemous 2" }];

const fillerGames = [{ name: "League of Legends" }, { name: "Minecraft" }];

const cringeGames = ["VRChat"];

export default function LastPlayedGame() {
  const [loading, setLoading] = useState<boolean>(true);
  const [lastPlayedGames, setLastPlayedGames] = useState<any[]>([]); // Inicializado como array vacío

  const fetchLastPlayedGame = async () => {
    try {
      const response = await fetch("/api/steam/lastPlayedGame");
      if (!response.ok) {
        throw new Error("Network response was not ok");
      }
      const data = await response.json();

      // 1. Obtener los juegos iniciales de la respuesta de forma segura
      let apiGames = data?.response?.games || [];

      // 2. Filtrar los juegos que contienen "Demo" (case-insensitive para evitar fallos si viene "demo" o "DEMO")
      let filteredGames = apiGames.filter(
        (game: any) => !game?.name?.toLowerCase().includes("demo"),
      );

      filteredGames = filteredGames.filter(
        (game: any) => !cringeGames.includes(game?.name),
      );

      // 3. Si faltan juegos para llegar a 3, rellenamos secuencialmente
      if (filteredGames.length < 3) {
        // Combinamos los fallbacks disponibles que NO estén ya incluidos en la lista filtrada
        const poolDeRelleno = [...fallbackGames, ...fillerGames];

        for (const fallback of poolDeRelleno) {
          if (filteredGames.length >= 3) break; // Ya tenemos los 3 juegos mínimos

          // Evitamos meter un juego repetido si la API ya lo traía
          const yaExiste = filteredGames.some(
            (g: any) => g.name.toLowerCase() === fallback.name.toLowerCase(),
          );

          if (!yaExiste) {
            filteredGames.push(fallback);
          }
        }
      }

      // Guardamos el array final procesado
      setLastPlayedGames(filteredGames);
    } catch (error) {
      console.error("Error fetching games:", error);
      // En caso de error total de la API, mostramos los fallbacks directamente
      setLastPlayedGames(fallbackGames);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLastPlayedGame();
  }, []);

  return loading ? (
    <Skeleton baseColor="#20202071" highlightColor="#44444462" height={20} />
  ) : (
    <>
      {lastPlayedGames.map((game: any, index: number) => (
        <div key={index}>{game?.name}</div>
      ))}
    </>
  );
}
