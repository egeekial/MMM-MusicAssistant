const test = require("node:test");
const assert = require("node:assert/strict");
const { buildPayload } = require("../MaState.js");

const COVER = "https://example.org/covers/rumours.jpg";
const OPTS = {
  imageSize: 512,
  preferredBase: "http://ma.example:8095/",
  serverInfo: { base_url: "http://172.17.0.2:8095", schema_version: 31 }
};

function radio(streamdetails) {
  return {
    state: "playing",
    current_item: {
      name: "Turntable",
      image: { path: "logo.png", provider: "builtin", proxy_id: "station" },
      media_item: { media_type: "radio", name: "Turntable" },
      streamdetails: { media_type: "radio", ...streamdetails }
    }
  };
}

function withCover(image_url) {
  return buildPayload(
    radio({ stream_metadata: { title: "Dreams", artist: "Fleetwood Mac", image_url } }),
    OPTS
  );
}

test("radio shows the stream's track, album and cover", () => {
  const p = buildPayload(
    radio({
      stream_title: "Fleetwood Mac - Dreams - Live",
      stream_metadata: {
        title: "Dreams - Live",
        artist: "Fleetwood Mac",
        album: "Rumours",
        image_url: COVER
      }
    }),
    OPTS
  );
  assert.equal(p.title, "Dreams - Live");
  assert.equal(p.artist, "Fleetwood Mac");
  assert.equal(p.album, "Rumours");
  for (const url of [p.imageUrl, p.bgImageUrl]) {
    assert.equal(new URL(url).searchParams.get("url"), COVER);
  }
  assert.match(p.imageUrl, /w=512.*fit=contain/);
  assert.match(p.bgImageUrl, /w=256.*fit=cover/);
});

test("radio without stream metadata keeps the stream title and station logo", () => {
  const p = buildPayload(radio({ stream_title: "Fleetwood Mac - Dreams" }), OPTS);
  assert.equal(p.title, "Dreams");
  assert.equal(p.artist, "Fleetwood Mac");
  assert.equal(p.album, "");
  assert.equal(p.imageUrl, "http://ma.example:8095/imageproxy/station?size=512");
});

test("a missing or invalid cover falls back to the station logo", () => {
  for (const bad of [null, "", "not a url", "javascript:alert(1)"]) {
    assert.equal(withCover(bad).imageUrl, "http://ma.example:8095/imageproxy/station?size=512");
  }
});

test("a cover on Music Assistant's proxy uses the configured address and size", () => {
  const p = withCover("http://172.17.0.2:8095/imageproxy/abc?size=0&fmt=png");
  assert.equal(p.imageUrl, "http://ma.example:8095/imageproxy/abc?size=512&fmt=png");
  assert.equal(p.bgImageUrl, "http://ma.example:8095/imageproxy/abc?size=256&fmt=png");
});

test("a cover on the local network is loaded directly", () => {
  for (const url of ["http://192.168.1.9/a.jpg", "http://pi.local/a.jpg", "http://pi:8000/a.jpg"]) {
    assert.equal(withCover(url).imageUrl, url);
  }
});

test("ordinary tracks keep their own album and art", () => {
  const p = buildPayload(
    {
      state: "playing",
      current_item: {
        media_item: {
          media_type: "track",
          name: "Dreams",
          artists: [{ name: "Fleetwood Mac" }],
          album: { name: "Rumours", image: { proxy_id: "album" } }
        },
        streamdetails: { media_type: "track", stream_metadata: { title: "x", image_url: COVER } }
      }
    },
    OPTS
  );
  assert.equal(p.title, "Dreams");
  assert.equal(p.album, "Rumours");
  assert.equal(p.imageUrl, "http://ma.example:8095/imageproxy/album?size=512");
});
