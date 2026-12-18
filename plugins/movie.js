const { cmd } = require("../command");
const puppeteer = require("puppeteer");

const pendingSearch = {};
const pendingQuality = {};

const TIMEOUT = 10 * 60 * 1000;
const MAX_SIZE_MB = 2048;

function normalizeQuality(text) {
    if (!text) return "Unknown";

    const value = text.toUpperCase();

    if (/1080|FHD/.test(value)) return "1080p";
    if (/720|HD/.test(value)) return "720p";
    if (/480|SD/.test(value)) return "480p";

    return text.trim();
}

function getDirectPixeldrainUrl(url) {
    if (!url) return null;

    const match = url.match(/pixeldrain\.com\/(?:u|api\/file)\/([a-zA-Z0-9]+)/);

    if (!match) return null;

    return `https://pixeldrain.com/api/file/${match[1]}?download`;
}

function parseSize(size) {
    if (!size) return Infinity;

    const match = size.toUpperCase().match(/([\d.]+)\s*(GB|MB)/);

    if (!match) return Infinity;

    const value = parseFloat(match[1]);

    return match[2] === "GB" ? value * 1024 : value;
}

async function createBrowser() {
    return await puppeteer.launch({
        headless: true,
        args: [
            "--no-sandbox",
            "--disable-setuid-sandbox",
            "--disable-dev-shm-usage",
            "--disable-gpu"
        ]
    });
}

async function searchMovies(query) {
    let browser;

    try {
        browser = await createBrowser();

        const page = await browser.newPage();

        page.setDefaultNavigationTimeout(30000);

        const searchUrl =
            `https://sinhalasub.lk/?s=${encodeURIComponent(query)}&post_type=movies`;

        await page.goto(searchUrl, {
            waitUntil: "domcontentloaded",
            timeout: 30000
        });

        await page.waitForSelector(".display-item .item-box", {
            timeout: 15000
        }).catch(() => null);

        const results = await page.$$eval(
            ".display-item .item-box",
            boxes => boxes.slice(0, 10).map((box, index) => {
                const a = box.querySelector("a");
                const img = box.querySelector(".thumb");

                return {
                    id: index + 1,
                    title: a?.title?.trim() || "",
                    movieUrl: a?.href || "",
                    thumb: img?.src || "",
                    language:
                        box.querySelector(".item-desc-giha .language")
                            ?.textContent?.trim() || "",
                    quality:
                        box.querySelector(".item-desc-giha .quality")
                            ?.textContent?.trim() || "",
                    qty:
                        box.querySelector(".item-desc-giha .qty")
                            ?.textContent?.trim() || ""
                };
            }).filter(movie => movie.title && movie.movieUrl)
        );

        return results;

    } catch (error) {
        console.error("Movie Search Error:", error);
        throw new Error("Unable to search movies. Please try again later.");

    } finally {
        if (browser) await browser.close().catch(() => {});
    }
}

async function getMovieMetadata(url) {
    let browser;

    try {
        browser = await createBrowser();

        const page = await browser.newPage();

        page.setDefaultNavigationTimeout(30000);

        await page.goto(url, {
            waitUntil: "domcontentloaded",
            timeout: 30000
        });

        const metadata = await page.evaluate(() => {
            const getText = el => el?.textContent?.trim() || "";

            const getList = selector =>
                Array.from(document.querySelectorAll(selector))
                    .map(el => el.textContent.trim())
                    .filter(Boolean);

            const title = getText(
                document.querySelector(".info-details .details-title h3")
            );

            let language = "";
            let directors = [];
            let stars = [];

            document.querySelectorAll(".info-col p").forEach(p => {
                const strong = p.querySelector("strong");

                if (!strong) return;

                const txt = strong.textContent.trim();

                if (txt.includes("Language:")) {
                    language =
                        strong.nextSibling?.textContent?.trim() || "";
                }

                if (txt.includes("Director:")) {
                    directors = Array.from(p.querySelectorAll("a"))
                        .map(a => a.textContent.trim());
                }

                if (txt.includes("Stars:")) {
                    stars = Array.from(p.querySelectorAll("a"))
                        .map(a => a.textContent.trim());
                }
            });

            const duration = getText(
                document.querySelector(
                    ".info-details .data-views[itemprop='duration']"
                )
            );

            const imdb = getText(
                document.querySelector(".info-details .data-imdb")
            ).replace("IMDb:", "").trim();

            const genres = getList(".details-genre a");

            const thumbnail =
                document.querySelector(".splash-bg img")?.src || "";

            return {
                title,
                language,
                duration,
                imdb,
                genres,
                directors,
                stars,
                thumbnail
            };
        });

        if (!metadata.title) {
            throw new Error("Movie details not found.");
        }

        return metadata;

    } catch (error) {
        console.error("Movie Metadata Error:", error);
        throw error;

    } finally {
        if (browser) await browser.close().catch(() => {});
    }
}

async function getPixeldrainLinks(movieUrl) {
    let browser;

    try {
        browser = await createBrowser();

        const page = await browser.newPage();

        page.setDefaultNavigationTimeout(30000);

        await page.goto(movieUrl, {
            waitUntil: "domcontentloaded",
            timeout: 30000
        });

        const linksData = await page.$$eval(
            ".link-pixeldrain tbody tr",
            rows => rows.map(row => {
                const a = row.querySelector(".link-opt a");

                return {
                    pageLink: a?.href || "",
                    quality:
                        row.querySelector(".quality")?.textContent?.trim() || "",
                    size:
                        row.querySelector("td:nth-child(3) span")
                            ?.textContent?.trim() || ""
                };
            }).filter(item => item.pageLink)
        );

        const directLinks = [];

        for (const item of linksData) {
            let subPage;

            try {
                if (parseSize(item.size) > MAX_SIZE_MB) continue;

                subPage = await browser.newPage();

                subPage.setDefaultNavigationTimeout(20000);

                await subPage.goto(item.pageLink, {
                    waitUntil: "domcontentloaded",
                    timeout: 20000
                });

                const selector = ".wait-done a[href]";

                await subPage.waitForSelector(selector, {
                    timeout: 15000
                });

                const finalUrl = await subPage.$eval(
                    selector,
                    el => el.href
                );

                const directUrl = getDirectPixeldrainUrl(finalUrl);

                if (!directUrl) continue;

                directLinks.push({
                    link: directUrl,
                    quality: normalizeQuality(item.quality),
                    size: item.size
                });

            } catch (error) {
                console.error("Pixeldrain Link Error:", error.message);

            } finally {
                if (subPage) {
                    await subPage.close().catch(() => {});
                }
            }
        }

        return directLinks;

    } catch (error) {
        console.error("Pixeldrain Fetch Error:", error);
        throw new Error("Unable to fetch download links.");

    } finally {
        if (browser) await browser.close().catch(() => {});
    }
}

// --------------------------------------
// MOVIE SEARCH COMMAND
// --------------------------------------

cmd({
    pattern: "movie",
    alias: ["sinhalasub", "films", "cinema"],
    react: "🎬",
    desc: "Search and download movies",
    category: "download",
    filename: __filename
}, async (danuwa, mek, m, { from, q, sender, reply }) => {

    if (!q) {
        return reply(
            "*🎬 Movie Search Plugin*\n\n" +
            "Usage: .movie movie_name\n" +
            "Example: .movie avengers"
        );
    }

    try {
        await reply("*🔍 Searching for movies...*");

        const searchResults = await searchMovies(q);

        if (!searchResults.length) {
            return reply("*❌ No movies found!*");
        }

        pendingSearch[sender] = {
            results: searchResults,
            timestamp: Date.now()
        };

        let text = "*🎬 Movie Search Results*\n\n";

        searchResults.forEach((movie, index) => {
            text += `*${index + 1}.* ${movie.title}\n`;
            text += `   📝 Language: ${movie.language || "Unknown"}\n`;
            text += `   📊 Quality: ${movie.quality || "Unknown"}\n`;
            text += `   🎞️ Format: ${movie.qty || "Unknown"}\n\n`;
        });

        text += `*Reply with a number (1-${searchResults.length})*`;

        await reply(text);

    } catch (error) {
        console.error("Movie Command Error:", error);
        await reply(`*❌ Search Error:*\n${error.message}`);
    }
});

// --------------------------------------
// SELECT MOVIE
// --------------------------------------

cmd({
    filter: (text, { sender }) =>
        pendingSearch[sender] &&
        /^\d+$/.test(text.trim()) &&
        Number(text.trim()) >= 1 &&
        Number(text.trim()) <= pendingSearch[sender].results.length

}, async (danuwa, mek, m, { body, sender, reply, from }) => {

    try {
        await danuwa.sendMessage(from, {
            react: { text: "✅", key: m.key }
        });

        const index = Number(body.trim()) - 1;

        const selected = pendingSearch[sender].results[index];

        delete pendingSearch[sender];

        await reply("*⏳ Getting movie information...*");

        const metadata = await getMovieMetadata(selected.movieUrl);

        let msg = `*🎬 ${metadata.title}*\n\n`;

        msg += `*📝 Language:* ${metadata.language || "Unknown"}\n`;
        msg += `*⏱️ Duration:* ${metadata.duration || "Unknown"}\n`;
        msg += `*⭐ IMDb:* ${metadata.imdb || "N/A"}\n`;
        msg += `*🎭 Genres:* ${metadata.genres.join(", ") || "Unknown"}\n`;
        msg += `*🎥 Directors:* ${metadata.directors.join(", ") || "Unknown"}\n`;
        msg += `*🌟 Stars:* ${metadata.stars.slice(0, 5).join(", ") || "Unknown"}\n\n`;

        msg += "*🔗 Fetching download links... Please wait.*";

        if (metadata.thumbnail) {
            await danuwa.sendMessage(from, {
                image: { url: metadata.thumbnail },
                caption: msg
            }, { quoted: mek });
        } else {
            await danuwa.sendMessage(from, {
                text: msg
            }, { quoted: mek });
        }

        const downloadLinks = await getPixeldrainLinks(
            selected.movieUrl
        );

        if (!downloadLinks.length) {
            return reply(
                "*❌ No download links found!*\n\n" +
                "Please try another movie."
            );
        }

        pendingQuality[sender] = {
            movie: {
                metadata,
                downloadLinks
            },
            timestamp: Date.now()
        };

        let qualityMsg = "*📥 Available Qualities (Max 2GB)*\n\n";

        downloadLinks.forEach((item, index) => {
            qualityMsg += `*${index + 1}.* ${item.quality} - ${item.size}\n`;
        });

        qualityMsg += "\n*Reply with quality number to download the movie.*";

        await danuwa.sendMessage(from, {
            text: qualityMsg
        }, { quoted: mek });

    } catch (error) {
        console.error("Movie Selection Error:", error);

        await reply(
            `*❌ Movie Error:*\n${error.message || "Unknown error"}`
        );
    }
});

// --------------------------------------
// SELECT QUALITY & SEND MOVIE
// --------------------------------------

cmd({
    filter: (text, { sender }) =>
        pendingQuality[sender] &&
        /^\d+$/.test(text.trim()) &&
        Number(text.trim()) >= 1 &&
        Number(text.trim()) <=
            pendingQuality[sender].movie.downloadLinks.length

}, async (danuwa, mek, m, { body, sender, reply, from }) => {

    try {
        await danuwa.sendMessage(from, {
            react: { text: "✅", key: m.key }
        });

        const index = Number(body.trim()) - 1;

        const { movie } = pendingQuality[sender];

        delete pendingQuality[sender];

        const selectedLink = movie.downloadLinks[index];

        const directUrl = getDirectPixeldrainUrl(selectedLink.link);

        if (!directUrl) {
            return reply("*❌ Invalid Pixeldrain Download URL!*");
        }

        const fileName =
            `${movie.metadata.title.substring(0, 50)} - ${selectedLink.quality}.mp4`
                .replace(/[^\w\s.-]/g, "");

        await reply(
            `*⬇️ Sending Movie...*\n\n` +
            `🎬 ${movie.metadata.title}\n` +
            `📊 Quality: ${selectedLink.quality}\n` +
            `💾 Size: ${selectedLink.size}\n\n` +
            `*Please wait...*`
        );

        await danuwa.sendMessage(from, {
            document: {
                url: directUrl
            },
            mimetype: "video/mp4",
            fileName: fileName,
            caption:
                `*🎬 ${movie.metadata.title}*\n\n` +
                `*📊 Quality:* ${selectedLink.quality}\n` +
                `*💾 Size:* ${selectedLink.size}\n\n` +
                `*Enjoy your movie! 🍿*`
        }, { quoted: mek });

    } catch (error) {
        console.error("Movie Document Error:", error);

        await reply(
            `*❌ Failed to send movie!*\n\n${error.message || "Unknown error"}`
        );
    }
});

// --------------------------------------
// PENDING DATA CLEANUP
// --------------------------------------

const cleanup = setInterval(() => {
    const now = Date.now();

    for (const sender in pendingSearch) {
        if (now - pendingSearch[sender].timestamp > TIMEOUT) {
            delete pendingSearch[sender];
        }
    }

    for (const sender in pendingQuality) {
        if (now - pendingQuality[sender].timestamp > TIMEOUT) {
            delete pendingQuality[sender];
        }
    }
}, 5 * 60 * 1000);

if (cleanup.unref) cleanup.unref();

module.exports = {
    pendingSearch,
    pendingQuality
};
