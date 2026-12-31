const bundledManifests = [
  {
    "name": "111477 stremio",
    "resources": [
      "stream"
    ],
    "types": [
      "movie",
      "series"
    ],
    "idPrefixes": [
      "tmdb:",
      "tt"
    ],
    "catalogs": []
  },
  {
    "name": "CNCVerse",
    "resources": [],
    "types": [],
    "catalogs": []
  },
  {
    "name": "PlavioHD",
    "resources": [
      "stream",
      {
        "name": "subtitles",
        "types": [
          "movie",
          "series"
        ],
        "idPrefixes": [
          "tt"
        ]
      }
    ],
    "types": [
      "movie",
      "series"
    ],
    "idPrefixes": [
      "tmdb:",
      "tt"
    ],
    "catalogs": []
  },
  {
    "name": "webstreamr-masoko",
    "resources": [
      "stream"
    ],
    "types": [
      "movie",
      "series"
    ],
    "idPrefixes": [
      "tmdb:",
      "tt"
    ],
    "catalogs": []
  },
  {
    "name": "HdHub",
    "resources": [
      "stream",
      "catalog"
    ],
    "types": [
      "movie",
      "series",
      "HdHub"
    ],
    "idPrefixes": [
      "tt",
      "tmdb:",
      "kitsu:"
    ],
    "catalogs": []
  },
  {
    "name": "yastream",
    "resources": [
      "catalog",
      {
        "name": "meta",
        "types": [
          "movie",
          "series"
        ],
        "idPrefixes": [
          "idrama",
          "kisskh",
          "onetouchtv",
          "asiantv",
          "kissbae",
          "mkvdrama"
        ]
      },
      "stream",
      "subtitles"
    ],
    "types": [
      "movie",
      "series"
    ],
    "idPrefixes": [
      "tt",
      "tmdb",
      "tvdb",
      "idrama",
      "kisskh",
      "onetouchtv",
      "asiantv",
      "kissbae",
      "mkvdrama"
    ],
    "catalogs": [
      {
        "id": "kisskh.series.Korean",
        "type": "series",
        "name": "[yastream] kisskh Korean",
        "extra": [
          {
            "name": "skip",
            "isRequired": false
          }
        ]
      },
      {
        "id": "kisskh.series.Search",
        "type": "series",
        "name": "[yastream] kisskh Search",
        "extra": [
          {
            "name": "skip",
            "isRequired": false
          },
          {
            "name": "search",
            "isRequired": true
          }
        ]
      },
      {
        "id": "kisskh.movie.Search",
        "type": "movie",
        "name": "[yastream] kisskh Search",
        "extra": [
          {
            "name": "skip",
            "isRequired": false
          },
          {
            "name": "search",
            "isRequired": true
          }
        ]
      },
      {
        "id": "onetouchtv.series.Korean",
        "type": "series",
        "name": "[yastream] onetouchtv Korean",
        "extra": [
          {
            "name": "skip",
            "isRequired": false
          }
        ]
      },
      {
        "id": "onetouchtv.series.Search",
        "type": "series",
        "name": "[yastream] onetouchtv Search",
        "extra": [
          {
            "name": "skip",
            "isRequired": false
          },
          {
            "name": "search",
            "isRequired": true
          }
        ]
      }
    ]
  }
]
