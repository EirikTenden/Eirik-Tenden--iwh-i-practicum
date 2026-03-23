require('dotenv').config();
const express = require('express');
const axios = require('axios');
const app = express();

app.set('view engine', 'pug');
app.use(express.static(__dirname + '/public'));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// ROUTE 1 - Hjemmesiden
app.get("/", async (req, res) => {
    const url = "https://api.hubapi.com/crm/v3/objects/2-200029534";
    const headers = {
        Authorization: `Bearer ${process.env.PRIVATE_APP_ACCESS}`,
        "Content-Type": "application/json" 
    }
    try {
        const resp = await axios.get(url, {
            headers,
            params: {
                properties: 'pet_name,pet_age,pet_type' 
            }
        });
        const data = resp.data.results;
        console.log(data);
        res.render("homepage", { title: "Custom Objects | HubSpot", data: data });
    } catch (error) {
        console.error("Feil ved henting av data:", error);
        res.status(500).send("Noe gikk galt ved henting av data")
    }
});

// ROUTE 2 - Vis skjema (Fjernet 's' i /updates-cobj slik at den matcher oppgaven)
app.get("/update-cobj", async (req, res) => {
    try {
        res.render("updates", {
            title: "Update Custom Object Form | Integrating With HubSpot I Practicum"
        });
    } catch (error) {
        console.error(error);
    }
});

// ROUTE 3 - Lagre data og send til HubSpot
app.post("/update-cobj", async (req, res) => {
    const newEntity = {
        properties: {
            // Fjernet mellomrommene her. HubSpot liker ikke "Pet name".
            "pet_name": req.body.newName,
            "pet_type": req.body.newType,
            "pet_age": req.body.newAge
        }
    }
    const updateCobj = `https://api.hubapi.com/crm/v3/objects/2-200029534`;
    const headers = {
        Authorization: `Bearer ${process.env.PRIVATE_APP_ACCESS}`,
        'Content-Type': 'application/json'
    };
    try {
        // Endret updateDate til newEntity (som du kalte variabelen over)
        await axios.post(updateCobj, newEntity, { headers });
        
        // Endret den lange URLen til kun '/' (slik oppgaven ber om)
        res.redirect('/');
    } catch (error) {
        // La til litt ekstra feilhåndtering her slik at terminalen forteller deg NØYAKTIG hva HubSpot klager på hvis det feiler
        console.error("Feil ved lagring i HubSpot:", error.response ? error.response.data : error.message);
        res.status(500).send("Noe gikk galt ved lagring");
    }
});

app.listen(3000, () => console.log('Listening on http://localhost:3000'));