window.BENCHMARK_DATA = {
  "lastUpdate": 1798308426587,
  "repoUrl": "https://github.com/loks0n/rapid-draughts",
  "entries": {
    "Performance Benchmarks": [
      {
        "commit": {
          "author": {
            "name": "loks0n",
            "username": "loks0n"
          },
          "committer": {
            "name": "loks0n",
            "username": "loks0n"
          },
          "id": "13282acf0ac2663dc5f90fb7e5b186f14e3536c1",
          "message": "perf: transposition table and generated moves",
          "timestamp": "2026-08-15T22:55:37Z",
          "url": "https://github.com/loks0n/rapid-draughts/pull/16/commits/13282acf0ac2663dc5f90fb7e5b186f14e3536c1"
        },
        "date": 1798253343669,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Move Generation",
            "value": 0.022814000000039414,
            "range": "0.47564599999998336",
            "unit": "ms"
          },
          {
            "name": "Random Computer (100 moves)",
            "value": 0.7360419999999976,
            "range": "2.129899999999907",
            "unit": "ms"
          },
          {
            "name": "Alpha-Beta (depth 3)",
            "value": 0.8155669999999873,
            "range": "0.6496159999999236",
            "unit": "ms"
          },
          {
            "name": "Alpha-Beta (depth 5)",
            "value": 2.0858269999999948,
            "range": "2.0018620000000737",
            "unit": "ms"
          },
          {
            "name": "Alpha-Beta (depth 7)",
            "value": 6.754768000000013,
            "range": "1.762108000000012",
            "unit": "ms"
          },
          {
            "name": "Italian Alpha-Beta (depth 5)",
            "value": 7.810500000000047,
            "range": "4.576804000000038",
            "unit": "ms"
          },
          {
            "name": "International Alpha-Beta (depth 5)",
            "value": 36.490767000000005,
            "range": "3.4086640000000443",
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "22452787+loks0n@users.noreply.github.com",
            "name": "Luke B. Silver",
            "username": "loks0n"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "31c44a5f78261b8f8a4cb759b97cb06e81808927",
          "message": "Merge pull request #16 from loks0n/claude/trusting-shannon-63q40x\n\nperf: transposition table and generated moves",
          "timestamp": "2026-12-26T02:49:15Z",
          "tree_id": "c52fa5747cd933ded400336e7e3b17b0ad47acd5",
          "url": "https://github.com/loks0n/rapid-draughts/commit/31c44a5f78261b8f8a4cb759b97cb06e81808927"
        },
        "date": 1798253395524,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Move Generation",
            "value": 0.03446400000007088,
            "range": "0.6840969999998379",
            "unit": "ms"
          },
          {
            "name": "Random Computer (100 moves)",
            "value": 1.0566620000001876,
            "range": "2.07382100000018",
            "unit": "ms"
          },
          {
            "name": "Alpha-Beta (depth 3)",
            "value": 1.2613839999999072,
            "range": "1.0453820000002452",
            "unit": "ms"
          },
          {
            "name": "Alpha-Beta (depth 5)",
            "value": 4.103560000000016,
            "range": "2.988798999999972",
            "unit": "ms"
          },
          {
            "name": "Alpha-Beta (depth 7)",
            "value": 12.901149999999916,
            "range": "5.813542000000098",
            "unit": "ms"
          },
          {
            "name": "Italian Alpha-Beta (depth 5)",
            "value": 14.524570999999924,
            "range": "6.874346999999943",
            "unit": "ms"
          },
          {
            "name": "International Alpha-Beta (depth 5)",
            "value": 64.58516299999974,
            "range": "8.679740999999922",
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "name": "loks0n",
            "username": "loks0n"
          },
          "committer": {
            "name": "loks0n",
            "username": "loks0n"
          },
          "id": "f56d573de24f5f78d952fcd25ac2e6d8bcb023d2",
          "message": "feat: add intermediates to moves",
          "timestamp": "2026-08-15T22:55:37Z",
          "url": "https://github.com/loks0n/rapid-draughts/pull/17/commits/f56d573de24f5f78d952fcd25ac2e6d8bcb023d2"
        },
        "date": 1798253772592,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Move Generation",
            "value": 0.01996999999983018,
            "range": "0.6647620000001098",
            "unit": "ms"
          },
          {
            "name": "Random Computer (100 moves)",
            "value": 0.6013399999999365,
            "range": "2.4610109999998713",
            "unit": "ms"
          },
          {
            "name": "Alpha-Beta (depth 3)",
            "value": 0.5936480000000302,
            "range": "0.6258259999999609",
            "unit": "ms"
          },
          {
            "name": "Alpha-Beta (depth 5)",
            "value": 1.9627140000000054,
            "range": "1.6922530000001643",
            "unit": "ms"
          },
          {
            "name": "Alpha-Beta (depth 7)",
            "value": 6.2210439999998925,
            "range": "1.7680049999999028",
            "unit": "ms"
          },
          {
            "name": "Italian Alpha-Beta (depth 5)",
            "value": 8.485083000000031,
            "range": "4.123019000000113",
            "unit": "ms"
          },
          {
            "name": "International Alpha-Beta (depth 5)",
            "value": 16.503074000000197,
            "range": "4.771567999999888",
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "22452787+loks0n@users.noreply.github.com",
            "name": "Luke B. Silver",
            "username": "loks0n"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "3a54ea07ce142beb3a40bd6017ca7db69e077f8b",
          "message": "Merge pull request #17 from loks0n/claude/trusting-shannon-63q40x\n\nfeat: add intermediates to moves",
          "timestamp": "2026-12-26T02:56:24Z",
          "tree_id": "ee10b6c5f815a1028930625f34c7ce04356c80b7",
          "url": "https://github.com/loks0n/rapid-draughts/commit/3a54ea07ce142beb3a40bd6017ca7db69e077f8b"
        },
        "date": 1798253815199,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Move Generation",
            "value": 0.011988999999857697,
            "range": "0.47606699999982993",
            "unit": "ms"
          },
          {
            "name": "Random Computer (100 moves)",
            "value": 0.6540319999999156,
            "range": "1.0549949999999626",
            "unit": "ms"
          },
          {
            "name": "Alpha-Beta (depth 3)",
            "value": 0.6586389999999938,
            "range": "0.4845839999998134",
            "unit": "ms"
          },
          {
            "name": "Alpha-Beta (depth 5)",
            "value": 1.6059480000001258,
            "range": "0.9313019999997323",
            "unit": "ms"
          },
          {
            "name": "Alpha-Beta (depth 7)",
            "value": 4.885931000000028,
            "range": "0.884375000000091",
            "unit": "ms"
          },
          {
            "name": "Italian Alpha-Beta (depth 5)",
            "value": 6.822231999999985,
            "range": "3.707922999999937",
            "unit": "ms"
          },
          {
            "name": "International Alpha-Beta (depth 5)",
            "value": 14.385361999999986,
            "range": "3.0090880000000197",
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "name": "loks0n",
            "username": "loks0n"
          },
          "committer": {
            "name": "loks0n",
            "username": "loks0n"
          },
          "id": "81d1be707577889b64a4daea2cbc18b4841b2f35",
          "message": "feat: add russian draughts",
          "timestamp": "2026-08-15T22:55:37Z",
          "url": "https://github.com/loks0n/rapid-draughts/pull/18/commits/81d1be707577889b64a4daea2cbc18b4841b2f35"
        },
        "date": 1798254313955,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Move Generation",
            "value": 0.011819000000059532,
            "range": "0.4451720000000705",
            "unit": "ms"
          },
          {
            "name": "Random Computer (100 moves)",
            "value": 0.6517059999999901,
            "range": "2.088577999999984",
            "unit": "ms"
          },
          {
            "name": "Alpha-Beta (depth 3)",
            "value": 0.5509100000000444,
            "range": "0.5094799999999395",
            "unit": "ms"
          },
          {
            "name": "Alpha-Beta (depth 5)",
            "value": 1.504652999999962,
            "range": "1.4867629999999963",
            "unit": "ms"
          },
          {
            "name": "Alpha-Beta (depth 7)",
            "value": 4.580384999999978,
            "range": "1.0908079999996971",
            "unit": "ms"
          },
          {
            "name": "Italian Alpha-Beta (depth 5)",
            "value": 6.67197299999998,
            "range": "3.447240999999849",
            "unit": "ms"
          },
          {
            "name": "International Alpha-Beta (depth 5)",
            "value": 14.453592999999955,
            "range": "0.757378000000017",
            "unit": "ms"
          },
          {
            "name": "Russian Alpha-Beta (depth 5)",
            "value": 3.7395409999999174,
            "range": "2.167662000000064",
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "22452787+loks0n@users.noreply.github.com",
            "name": "Luke B. Silver",
            "username": "loks0n"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "607cb4f20ea1575d8a0ad9d0bb0411b245bfb727",
          "message": "Merge pull request #18 from loks0n/claude/trusting-shannon-63q40x\n\nfeat: add russian draughts",
          "timestamp": "2026-12-26T03:05:29Z",
          "tree_id": "859cb1c2a55a5caa7004fdf7067b6c7127bf452c",
          "url": "https://github.com/loks0n/rapid-draughts/commit/607cb4f20ea1575d8a0ad9d0bb0411b245bfb727"
        },
        "date": 1798254367943,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Move Generation",
            "value": 0.029295000000047366,
            "range": "0.5955840000001444",
            "unit": "ms"
          },
          {
            "name": "Random Computer (100 moves)",
            "value": 1.30036199999995,
            "range": "1.9121259999999438",
            "unit": "ms"
          },
          {
            "name": "Alpha-Beta (depth 3)",
            "value": 0.7481189999998605,
            "range": "1.0258090000002085",
            "unit": "ms"
          },
          {
            "name": "Alpha-Beta (depth 5)",
            "value": 2.374231000000009,
            "range": "1.586556999999857",
            "unit": "ms"
          },
          {
            "name": "Alpha-Beta (depth 7)",
            "value": 7.222327000000178,
            "range": "3.1623639999997977",
            "unit": "ms"
          },
          {
            "name": "Italian Alpha-Beta (depth 5)",
            "value": 10.600754999999936,
            "range": "6.412453000000141",
            "unit": "ms"
          },
          {
            "name": "International Alpha-Beta (depth 5)",
            "value": 21.93053400000008,
            "range": "2.480489000000034",
            "unit": "ms"
          },
          {
            "name": "Russian Alpha-Beta (depth 5)",
            "value": 5.828759999999875,
            "range": "3.027270999999928",
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "name": "loks0n",
            "username": "loks0n"
          },
          "committer": {
            "name": "loks0n",
            "username": "loks0n"
          },
          "id": "bb9401ae5a94859e1b1c06821ee2577945da2770",
          "message": "feat: set up games from FEN and PDN",
          "timestamp": "2026-08-15T22:55:37Z",
          "url": "https://github.com/loks0n/rapid-draughts/pull/19/commits/bb9401ae5a94859e1b1c06821ee2577945da2770"
        },
        "date": 1798254650353,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Move Generation",
            "value": 0.017314999999825886,
            "range": "0.47228500000005624",
            "unit": "ms"
          },
          {
            "name": "Random Computer (100 moves)",
            "value": 0.9142959999999221,
            "range": "4.301001000000042",
            "unit": "ms"
          },
          {
            "name": "Alpha-Beta (depth 3)",
            "value": 0.8804559999998673,
            "range": "0.6527510000000802",
            "unit": "ms"
          },
          {
            "name": "Alpha-Beta (depth 5)",
            "value": 1.9525529999998525,
            "range": "1.1950690000001032",
            "unit": "ms"
          },
          {
            "name": "Alpha-Beta (depth 7)",
            "value": 5.959982000000082,
            "range": "1.1514440000003106",
            "unit": "ms"
          },
          {
            "name": "Italian Alpha-Beta (depth 5)",
            "value": 8.432841999999937,
            "range": "2.112017999999807",
            "unit": "ms"
          },
          {
            "name": "International Alpha-Beta (depth 5)",
            "value": 17.618120999999974,
            "range": "3.4868709999998373",
            "unit": "ms"
          },
          {
            "name": "Russian Alpha-Beta (depth 5)",
            "value": 4.5660909999996875,
            "range": "3.3413779999996223",
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "22452787+loks0n@users.noreply.github.com",
            "name": "Luke B. Silver",
            "username": "loks0n"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "23e5a9efd598c130de4f7e30ed0f171cd7c8c6a0",
          "message": "Merge pull request #19 from loks0n/claude/trusting-shannon-63q40x\n\nfeat: set up games from FEN and PDN",
          "timestamp": "2026-12-26T03:11:02Z",
          "tree_id": "679cf8147e8d1434db5a1537fdefacf2729323cb",
          "url": "https://github.com/loks0n/rapid-draughts/commit/23e5a9efd598c130de4f7e30ed0f171cd7c8c6a0"
        },
        "date": 1798254697996,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Move Generation",
            "value": 0.01935800000001109,
            "range": "0.4350680000000011",
            "unit": "ms"
          },
          {
            "name": "Random Computer (100 moves)",
            "value": 0.725877999999966,
            "range": "3.023007000000007",
            "unit": "ms"
          },
          {
            "name": "Alpha-Beta (depth 3)",
            "value": 0.5916239999999107,
            "range": "0.6219579999999496",
            "unit": "ms"
          },
          {
            "name": "Alpha-Beta (depth 5)",
            "value": 1.8245650000001206,
            "range": "1.7213760000001912",
            "unit": "ms"
          },
          {
            "name": "Alpha-Beta (depth 7)",
            "value": 5.670842000000221,
            "range": "1.4468899999999394",
            "unit": "ms"
          },
          {
            "name": "Italian Alpha-Beta (depth 5)",
            "value": 8.032313000000158,
            "range": "1.493848000000071",
            "unit": "ms"
          },
          {
            "name": "International Alpha-Beta (depth 5)",
            "value": 17.136163000000124,
            "range": "2.200930999999855",
            "unit": "ms"
          },
          {
            "name": "Russian Alpha-Beta (depth 5)",
            "value": 4.520874000000049,
            "range": "3.0671270000000277",
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "name": "loks0n",
            "username": "loks0n"
          },
          "committer": {
            "name": "loks0n",
            "username": "loks0n"
          },
          "id": "601753149f98ab5e1965cd24e5d2c1975314e92c",
          "message": "perf: speed up move generation, search and games",
          "timestamp": "2026-08-15T22:55:37Z",
          "url": "https://github.com/loks0n/rapid-draughts/pull/20/commits/601753149f98ab5e1965cd24e5d2c1975314e92c"
        },
        "date": 1798255720436,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Move Generation",
            "value": 0.012734000000136803,
            "range": "0.6364730000000236",
            "unit": "ms"
          },
          {
            "name": "Random Computer (100 moves)",
            "value": 0.7520979999999327,
            "range": "0.9897799999998824",
            "unit": "ms"
          },
          {
            "name": "Alpha-Beta (depth 3)",
            "value": 0.6242310000000089,
            "range": "0.24684799999999996",
            "unit": "ms"
          },
          {
            "name": "Alpha-Beta (depth 5)",
            "value": 1.028141000000005,
            "range": "4.349995000000035",
            "unit": "ms"
          },
          {
            "name": "Alpha-Beta (depth 7)",
            "value": 3.6357969999999113,
            "range": "3.951142000000118",
            "unit": "ms"
          },
          {
            "name": "Italian Alpha-Beta (depth 5)",
            "value": 1.445897000000059,
            "range": "6.154387999999926",
            "unit": "ms"
          },
          {
            "name": "International Alpha-Beta (depth 5)",
            "value": 6.998036000000184,
            "range": "2.2905060000000503",
            "unit": "ms"
          },
          {
            "name": "Russian Alpha-Beta (depth 5)",
            "value": 2.843755000000101,
            "range": "1.8646440000002258",
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "22452787+loks0n@users.noreply.github.com",
            "name": "Luke B. Silver",
            "username": "loks0n"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "06409f9092890bebf6d549acd4c2adf70291f968",
          "message": "Merge pull request #20 from loks0n/claude/trusting-shannon-63q40x\n\nperf: speed up move generation, search and games",
          "timestamp": "2026-12-26T03:28:54Z",
          "tree_id": "903fa767becc8012045fcd29c08afebf80824c3f",
          "url": "https://github.com/loks0n/rapid-draughts/commit/06409f9092890bebf6d549acd4c2adf70291f968"
        },
        "date": 1798255766617,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Move Generation",
            "value": 0.009855000000015934,
            "range": "0.435139999999933",
            "unit": "ms"
          },
          {
            "name": "Random Computer (100 moves)",
            "value": 0.4471570000000611,
            "range": "0.4490889999999581",
            "unit": "ms"
          },
          {
            "name": "Alpha-Beta (depth 3)",
            "value": 0.37075400000003356,
            "range": "0.1390079999999898",
            "unit": "ms"
          },
          {
            "name": "Alpha-Beta (depth 5)",
            "value": 0.9556069999999863,
            "range": "2.2247719999999163",
            "unit": "ms"
          },
          {
            "name": "Alpha-Beta (depth 7)",
            "value": 2.1458840000001373,
            "range": "0.8339150000001609",
            "unit": "ms"
          },
          {
            "name": "Italian Alpha-Beta (depth 5)",
            "value": 1.0131619999999657,
            "range": "1.9222310000000107",
            "unit": "ms"
          },
          {
            "name": "International Alpha-Beta (depth 5)",
            "value": 4.168884000000162,
            "range": "1.3921579999998812",
            "unit": "ms"
          },
          {
            "name": "Russian Alpha-Beta (depth 5)",
            "value": 1.5453169999998408,
            "range": "1.6308739999999489",
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "name": "loks0n",
            "username": "loks0n"
          },
          "committer": {
            "name": "loks0n",
            "username": "loks0n"
          },
          "id": "2c14179ebec794d84d27b5658c67f438dfd047bc",
          "message": "docs: compare with other engines and cover the new features",
          "timestamp": "2026-08-15T22:55:37Z",
          "url": "https://github.com/loks0n/rapid-draughts/pull/21/commits/2c14179ebec794d84d27b5658c67f438dfd047bc"
        },
        "date": 1798256466931,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Move Generation",
            "value": 0.00851300000010724,
            "range": "0.4600470000000314",
            "unit": "ms"
          },
          {
            "name": "Random Computer (100 moves)",
            "value": 0.38361300000008214,
            "range": "2.40314699999999",
            "unit": "ms"
          },
          {
            "name": "Alpha-Beta (depth 3)",
            "value": 0.3301519999999982,
            "range": "3.4620180000000573",
            "unit": "ms"
          },
          {
            "name": "Alpha-Beta (depth 5)",
            "value": 0.9075749999999516,
            "range": "2.2149970000000394",
            "unit": "ms"
          },
          {
            "name": "Alpha-Beta (depth 7)",
            "value": 2.2460219999998117,
            "range": "1.4369859999999335",
            "unit": "ms"
          },
          {
            "name": "Italian Alpha-Beta (depth 5)",
            "value": 1.6197680000000219,
            "range": "2.473963999999796",
            "unit": "ms"
          },
          {
            "name": "International Alpha-Beta (depth 5)",
            "value": 4.00826300000017,
            "range": "1.2078729999998359",
            "unit": "ms"
          },
          {
            "name": "Russian Alpha-Beta (depth 5)",
            "value": 1.4966440000000603,
            "range": "2.259792999999945",
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "22452787+loks0n@users.noreply.github.com",
            "name": "Luke B. Silver",
            "username": "loks0n"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "d5dd438f427dbafec24522d0fc51199025021ffb",
          "message": "Merge pull request #21 from loks0n/claude/trusting-shannon-63q40x\n\ndocs: compare with other engines and cover the new features",
          "timestamp": "2026-12-26T03:41:24Z",
          "tree_id": "c36d38e762f2895fe886d271de416feb67249ceb",
          "url": "https://github.com/loks0n/rapid-draughts/commit/d5dd438f427dbafec24522d0fc51199025021ffb"
        },
        "date": 1798256521102,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Move Generation",
            "value": 0.01751800000010917,
            "range": "0.5876140000000305",
            "unit": "ms"
          },
          {
            "name": "Random Computer (100 moves)",
            "value": 0.6563599999999497,
            "range": "2.010559999999714",
            "unit": "ms"
          },
          {
            "name": "Alpha-Beta (depth 3)",
            "value": 0.5272660000000542,
            "range": "0.22338599999989128",
            "unit": "ms"
          },
          {
            "name": "Alpha-Beta (depth 5)",
            "value": 1.434252000000015,
            "range": "2.9044730000000527",
            "unit": "ms"
          },
          {
            "name": "Alpha-Beta (depth 7)",
            "value": 3.3238269999999375,
            "range": "2.503590999999915",
            "unit": "ms"
          },
          {
            "name": "Italian Alpha-Beta (depth 5)",
            "value": 1.567145999999866,
            "range": "2.816294000000198",
            "unit": "ms"
          },
          {
            "name": "International Alpha-Beta (depth 5)",
            "value": 5.6676310000000285,
            "range": "3.1813660000000255",
            "unit": "ms"
          },
          {
            "name": "Russian Alpha-Beta (depth 5)",
            "value": 2.310715000000073,
            "range": "3.0663240000001224",
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "name": "loks0n",
            "username": "loks0n"
          },
          "committer": {
            "name": "loks0n",
            "username": "loks0n"
          },
          "id": "c3fe60e8921b12a9efe258fb3cd84c57fb6e5f31",
          "message": "refactor: share the factories and adapters of the variants",
          "timestamp": "2026-08-15T22:55:37Z",
          "url": "https://github.com/loks0n/rapid-draughts/pull/22/commits/c3fe60e8921b12a9efe258fb3cd84c57fb6e5f31"
        },
        "date": 1798280905145,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Move Generation",
            "value": 0.005187999999861859,
            "range": "0.035041999999975815",
            "unit": "ms"
          },
          {
            "name": "Random Computer (100 moves)",
            "value": 0.2605580000001737,
            "range": "0.811239999999998",
            "unit": "ms"
          },
          {
            "name": "Alpha-Beta (depth 3)",
            "value": 0.06868199999985336,
            "range": "0.33601100000009865",
            "unit": "ms"
          },
          {
            "name": "Alpha-Beta (depth 5)",
            "value": 0.39348699999982273,
            "range": "0.2719160000001466",
            "unit": "ms"
          },
          {
            "name": "Alpha-Beta (depth 7)",
            "value": 2.647427999999991,
            "range": "0.5566109999999753",
            "unit": "ms"
          },
          {
            "name": "Italian Alpha-Beta (depth 5)",
            "value": 0.9135819999999057,
            "range": "0.2814600000001519",
            "unit": "ms"
          },
          {
            "name": "International Alpha-Beta (depth 5)",
            "value": 6.0872880000001715,
            "range": "2.146048999999948",
            "unit": "ms"
          },
          {
            "name": "Russian Alpha-Beta (depth 5)",
            "value": 2.0502879999999095,
            "range": "1.0270919999998114",
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "22452787+loks0n@users.noreply.github.com",
            "name": "Luke B. Silver",
            "username": "loks0n"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "d097ca6920e62bc4c7dd71b911a9b031392d1f09",
          "message": "Merge pull request #22 from loks0n/claude/trusting-shannon-63q40x\n\nrefactor: share the factories and adapters of the variants",
          "timestamp": "2026-12-26T10:30:16Z",
          "tree_id": "92c25b11efbea6fdbef4c52b47528a9d89e8acca",
          "url": "https://github.com/loks0n/rapid-draughts/commit/d097ca6920e62bc4c7dd71b911a9b031392d1f09"
        },
        "date": 1798281055671,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Move Generation",
            "value": 0.0068530000000919244,
            "range": "0.043859999999995125",
            "unit": "ms"
          },
          {
            "name": "Random Computer (100 moves)",
            "value": 0.3860700000000179,
            "range": "0.9533059999998841",
            "unit": "ms"
          },
          {
            "name": "Alpha-Beta (depth 3)",
            "value": 0.08367599999996855,
            "range": "0.36191299999995863",
            "unit": "ms"
          },
          {
            "name": "Alpha-Beta (depth 5)",
            "value": 0.5129660000000058,
            "range": "0.23739099999988866",
            "unit": "ms"
          },
          {
            "name": "Alpha-Beta (depth 7)",
            "value": 3.3161360000001423,
            "range": "1.9483589999999822",
            "unit": "ms"
          },
          {
            "name": "Italian Alpha-Beta (depth 5)",
            "value": 1.083697999999913,
            "range": "0.336667000000034",
            "unit": "ms"
          },
          {
            "name": "International Alpha-Beta (depth 5)",
            "value": 7.779429999999593,
            "range": "1.651495999999952",
            "unit": "ms"
          },
          {
            "name": "Russian Alpha-Beta (depth 5)",
            "value": 2.694980000000214,
            "range": "1.1290730000000622",
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "name": "loks0n",
            "username": "loks0n"
          },
          "committer": {
            "name": "loks0n",
            "username": "loks0n"
          },
          "id": "93fe10d0047bf6dee3ba384db8209b0806a550ed",
          "message": "Release 2.0.0",
          "timestamp": "2026-08-15T22:55:37Z",
          "url": "https://github.com/loks0n/rapid-draughts/pull/23/commits/93fe10d0047bf6dee3ba384db8209b0806a550ed"
        },
        "date": 1798282261418,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Move Generation",
            "value": 0.0047779999999875145,
            "range": "0.029061999999839827",
            "unit": "ms"
          },
          {
            "name": "Random Computer (100 moves)",
            "value": 0.28499299999998584,
            "range": "1.4971100000000206",
            "unit": "ms"
          },
          {
            "name": "Alpha-Beta (depth 3)",
            "value": 0.10465499999986605,
            "range": "0.3869950000000699",
            "unit": "ms"
          },
          {
            "name": "Alpha-Beta (depth 5)",
            "value": 0.3684659999998985,
            "range": "0.2977020000000721",
            "unit": "ms"
          },
          {
            "name": "Alpha-Beta (depth 7)",
            "value": 2.430445999999847,
            "range": "1.2566039999999248",
            "unit": "ms"
          },
          {
            "name": "Italian Alpha-Beta (depth 5)",
            "value": 0.8471170000000257,
            "range": "0.3219569999998839",
            "unit": "ms"
          },
          {
            "name": "International Alpha-Beta (depth 5)",
            "value": 5.423283999999967,
            "range": "1.3032329999996364",
            "unit": "ms"
          },
          {
            "name": "Russian Alpha-Beta (depth 5)",
            "value": 1.9284710000001724,
            "range": "3.0652869999998984",
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "22452787+loks0n@users.noreply.github.com",
            "name": "Luke B. Silver",
            "username": "loks0n"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "0ad8aa59c48bcb408d11cbcd992d40ac14c194fe",
          "message": "Merge pull request #23 from loks0n/claude/trusting-shannon-63q40x\n\nRelease 2.0.0",
          "timestamp": "2026-12-26T10:51:12Z",
          "tree_id": "866c164e45059c82ed1223c1dd02eb6607501277",
          "url": "https://github.com/loks0n/rapid-draughts/commit/0ad8aa59c48bcb408d11cbcd992d40ac14c194fe"
        },
        "date": 1798282311090,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Move Generation",
            "value": 0.004867000000103872,
            "range": "0.03137600000013663",
            "unit": "ms"
          },
          {
            "name": "Random Computer (100 moves)",
            "value": 0.2464260000001559,
            "range": "1.7641120000000683",
            "unit": "ms"
          },
          {
            "name": "Alpha-Beta (depth 3)",
            "value": 0.10758000000009815,
            "range": "0.344180999999935",
            "unit": "ms"
          },
          {
            "name": "Alpha-Beta (depth 5)",
            "value": 0.3621090000001459,
            "range": "0.22798800000009578",
            "unit": "ms"
          },
          {
            "name": "Alpha-Beta (depth 7)",
            "value": 2.4214410000001862,
            "range": "0.37154199999986304",
            "unit": "ms"
          },
          {
            "name": "Italian Alpha-Beta (depth 5)",
            "value": 0.8382059999999001,
            "range": "0.9047760000000835",
            "unit": "ms"
          },
          {
            "name": "International Alpha-Beta (depth 5)",
            "value": 5.356784999999945,
            "range": "0.9525169999997161",
            "unit": "ms"
          },
          {
            "name": "Russian Alpha-Beta (depth 5)",
            "value": 1.8597649999996975,
            "range": "0.2760700000003453",
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "name": "loks0n",
            "username": "loks0n"
          },
          "committer": {
            "name": "loks0n",
            "username": "loks0n"
          },
          "id": "3870f1cdfb64f39d3552c4a1b3fa9bac77aacbdb",
          "message": "build: move to oxfmt, oxlint, tsdown and TypeScript 7",
          "timestamp": "2026-08-15T22:55:37Z",
          "url": "https://github.com/loks0n/rapid-draughts/pull/24/commits/3870f1cdfb64f39d3552c4a1b3fa9bac77aacbdb"
        },
        "date": 1798307875682,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Move Generation",
            "value": 0.009969000000012329,
            "range": "0.0523380000000202",
            "unit": "ms"
          },
          {
            "name": "Random Computer (100 moves)",
            "value": 0.29742600000002994,
            "range": "0.648542999999961",
            "unit": "ms"
          },
          {
            "name": "Alpha-Beta (depth 3)",
            "value": 0.1266769999999724,
            "range": "0.3266010000000392",
            "unit": "ms"
          },
          {
            "name": "Alpha-Beta (depth 5)",
            "value": 0.5364419999999654,
            "range": "0.9965740000001233",
            "unit": "ms"
          },
          {
            "name": "Alpha-Beta (depth 7)",
            "value": 4.26833600000009,
            "range": "8.792689999999993",
            "unit": "ms"
          },
          {
            "name": "Italian Alpha-Beta (depth 5)",
            "value": 1.0696780000000672,
            "range": "0.27620600000000195",
            "unit": "ms"
          },
          {
            "name": "International Alpha-Beta (depth 5)",
            "value": 7.445356999999603,
            "range": "3.7737349999997605",
            "unit": "ms"
          },
          {
            "name": "Russian Alpha-Beta (depth 5)",
            "value": 2.4599950000001627,
            "range": "0.4394260000003669",
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "22452787+loks0n@users.noreply.github.com",
            "name": "Luke B. Silver",
            "username": "loks0n"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "a29897537443bfe3f310ea623b87c87be2f9f87a",
          "message": "Merge pull request #24 from loks0n/claude/trusting-shannon-63q40x\n\nbuild: move to oxfmt, oxlint, tsdown and TypeScript 7",
          "timestamp": "2026-12-26T18:04:39Z",
          "tree_id": "d99074e05bdc2c2d0ba9eaefe3ea21891852be95",
          "url": "https://github.com/loks0n/rapid-draughts/commit/a29897537443bfe3f310ea623b87c87be2f9f87a"
        },
        "date": 1798308305534,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Move Generation",
            "value": 0.004719000000022788,
            "range": "0.025858000000027914",
            "unit": "ms"
          },
          {
            "name": "Random Computer (100 moves)",
            "value": 0.22261500000001888,
            "range": "0.6996129999999994",
            "unit": "ms"
          },
          {
            "name": "Alpha-Beta (depth 3)",
            "value": 0.1704480000000217,
            "range": "0.27455100000003085",
            "unit": "ms"
          },
          {
            "name": "Alpha-Beta (depth 5)",
            "value": 0.5031380000000354,
            "range": "0.3398229999999103",
            "unit": "ms"
          },
          {
            "name": "Alpha-Beta (depth 7)",
            "value": 3.729076999999961,
            "range": "6.984160999999858",
            "unit": "ms"
          },
          {
            "name": "Italian Alpha-Beta (depth 5)",
            "value": 1.0991079999998874,
            "range": "1.2382669999999507",
            "unit": "ms"
          },
          {
            "name": "International Alpha-Beta (depth 5)",
            "value": 7.394496000000117,
            "range": "2.0494089999997414",
            "unit": "ms"
          },
          {
            "name": "Russian Alpha-Beta (depth 5)",
            "value": 2.5674730000000636,
            "range": "0.7497560000001613",
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "name": "loks0n",
            "username": "loks0n"
          },
          "committer": {
            "name": "loks0n",
            "username": "loks0n"
          },
          "id": "1b33e90d26518cc003f870abd9b8550e563b5ea0",
          "message": "Release 2.0.1",
          "timestamp": "2026-08-15T22:55:37Z",
          "url": "https://github.com/loks0n/rapid-draughts/pull/25/commits/1b33e90d26518cc003f870abd9b8550e563b5ea0"
        },
        "date": 1798308390499,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Move Generation",
            "value": 0.006031000000007225,
            "range": "0.036337000000060016",
            "unit": "ms"
          },
          {
            "name": "Random Computer (100 moves)",
            "value": 0.24488299999995888,
            "range": "0.650585000000035",
            "unit": "ms"
          },
          {
            "name": "Alpha-Beta (depth 3)",
            "value": 0.11861999999996442,
            "range": "0.3447840000000042",
            "unit": "ms"
          },
          {
            "name": "Alpha-Beta (depth 5)",
            "value": 0.41487300000000005,
            "range": "0.634886999999992",
            "unit": "ms"
          },
          {
            "name": "Alpha-Beta (depth 7)",
            "value": 3.0264900000000807,
            "range": "3.5660729999999603",
            "unit": "ms"
          },
          {
            "name": "Italian Alpha-Beta (depth 5)",
            "value": 0.8201810000000478,
            "range": "0.504551999999876",
            "unit": "ms"
          },
          {
            "name": "International Alpha-Beta (depth 5)",
            "value": 5.551954999999907,
            "range": "0.6550039999999626",
            "unit": "ms"
          },
          {
            "name": "Russian Alpha-Beta (depth 5)",
            "value": 1.9308209999999235,
            "range": "1.5961289999995643",
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "22452787+loks0n@users.noreply.github.com",
            "name": "Luke B. Silver",
            "username": "loks0n"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "55d9bee4a32cbb6f2c266da4a24d60cf07570237",
          "message": "Merge pull request #25 from loks0n/claude/trusting-shannon-63q40x\n\nRelease 2.0.1",
          "timestamp": "2026-12-26T18:06:39Z",
          "tree_id": "8882c0a28f7b204d8313331b8794a6b6a372bfb6",
          "url": "https://github.com/loks0n/rapid-draughts/commit/55d9bee4a32cbb6f2c266da4a24d60cf07570237"
        },
        "date": 1798308426281,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Move Generation",
            "value": 0.004497999999955482,
            "range": "0.023894999999981792",
            "unit": "ms"
          },
          {
            "name": "Random Computer (100 moves)",
            "value": 0.2339740000000461,
            "range": "0.7670330000000263",
            "unit": "ms"
          },
          {
            "name": "Alpha-Beta (depth 3)",
            "value": 0.0921910000000139,
            "range": "0.31988300000000436",
            "unit": "ms"
          },
          {
            "name": "Alpha-Beta (depth 5)",
            "value": 0.5198040000000219,
            "range": "0.6028079999999818",
            "unit": "ms"
          },
          {
            "name": "Alpha-Beta (depth 7)",
            "value": 3.6684979999999996,
            "range": "2.621845000000121",
            "unit": "ms"
          },
          {
            "name": "Italian Alpha-Beta (depth 5)",
            "value": 1.1558760000000348,
            "range": "1.2330490000001646",
            "unit": "ms"
          },
          {
            "name": "International Alpha-Beta (depth 5)",
            "value": 7.332437999999911,
            "range": "1.0564610000001267",
            "unit": "ms"
          },
          {
            "name": "Russian Alpha-Beta (depth 5)",
            "value": 2.406717000000299,
            "range": "0.6703330000000278",
            "unit": "ms"
          }
        ]
      }
    ]
  }
}