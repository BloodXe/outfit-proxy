// ============================================
// OUTFIT LOADER PROXY
// Despliega esto en Replit (gratis)
// ============================================
// 1. Ve a replit.com → Create Repl → Node.js
// 2. Copia este archivo como index.js
// 3. Corre el proyecto y copia la URL pública
// ============================================

const express = require("express");
const app = express();

app.get("/outfits/:userId", async (req, res) => {
  const userId = req.params.userId;
  const limit = req.query.limit || 50;
  try {
    // Obtener outfits guardados del usuario
    const outfitsRes = await fetch(
      `https://avatar.roblox.com/v1/users/${userId}/outfits?itemsPerPage=${limit}&isEditable=false`
    );
    const outfitsData = await outfitsRes.json();

    if (!outfitsData.data) return res.json({ outfits: [] });

    // Para cada outfit obtener su thumbnail
    const outfits = await Promise.all(
      outfitsData.data.map(async (outfit) => {
        let thumb = "";
        try {
          const thumbRes = await fetch(
            `https://thumbnails.roblox.com/v1/users/outfit-thumbnail?userOutfitIds=${outfit.id}&size=150x150&format=Png`
          );
          const thumbData = await thumbRes.json();
          thumb = thumbData.data?.[0]?.imageUrl || "";
        } catch (_) {}
        return {
          id: outfit.id,
          name: outfit.name,
          thumbnail: thumb,
        };
      })
    );

    res.json({ outfits });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.get("/userid/:username", async (req, res) => {
  try {
    const r = await fetch("https://users.roblox.com/v1/usernames/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ usernames: [req.params.username], excludeBannedUsers: true }),
    });
    const data = await r.json();
    const user = data?.data?.[0];
    if (!user) return res.status(404).json({ error: "Usuario no encontrado" });
    res.json({ id: user.id, name: user.name, displayName: user.displayName });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Outfit por ID (HumanoidDescription data)
app.get("/outfit-details/:outfitId", async (req, res) => {
  try {
    const r = await fetch(
      `https://avatar.roblox.com/v1/outfits/${req.params.outfitId}/details`
    );
    const data = await r.json();
    res.json(data);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});
//DWD
app.listen(3000, () => console.log("Proxy corriendo en puerto 3000"));