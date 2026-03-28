(function(root, factory) {
  var defaults = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = defaults;
  }
  if (root) {
    root.AETHER_DEFAULT_CATS = defaults.categories;
    root.AETHER_DEFAULT_PRODS = defaults.products;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function() {
  return {
    categories: [
      { id: 'lighting', name: 'Lighting' },
      { id: 'furniture', name: 'Furniture' },
      { id: 'objects', name: 'Objects' },
      { id: 'textiles', name: 'Textiles' }
    ],
    products: [
      {
        id: 1,
        name: 'Arc Brass Pendant',
        cat: 'lighting',
        price: 348,
        oldPrice: null,
        badge: 'new',
        rating: 5,
        desc: 'Hand-formed brass pendant. 32cm diameter. Adjustable cord to 2m.',
        variants: [
          { id: 'v1', color: 'Brass', hex: '#c9a96e', images: [] },
          { id: 'v2', color: 'Matte Black', hex: '#2a2a2a', images: [] }
        ]
      },
      {
        id: 2,
        name: 'Travertine Side Table',
        cat: 'furniture',
        price: 520,
        oldPrice: 680,
        badge: 'sale',
        rating: 5,
        desc: 'Honed travertine top on blackened steel frame. W45 x D45 x H52cm.',
        features: [
          'Honed natural travertine top',
          'Blackened powder-coated steel frame',
          'Weight capacity 40kg',
          'Ships flat-pack, assembly in 10 min'
        ],
        specs: 'Travertine stone, powder-coated steel. W45 x D45 x H52cm. Weight: 8.5kg.',
        care: 'Clean travertine with damp cloth. Avoid acids. Treat steel with furniture wax annually.',
        variants: [{ id: 'v1', color: 'Natural', hex: '#d4c4a8', images: [] }]
      },
      {
        id: 3,
        name: 'Studio Ceramic Vase',
        cat: 'objects',
        price: 128,
        oldPrice: null,
        badge: 'new',
        rating: 5,
        desc: 'Wheel-thrown stoneware with matte ash glaze. H32cm.',
        features: [
          'Hand wheel-thrown by studio artisans',
          'Food-safe matte glaze',
          'Each piece uniquely marked by hand',
          'Diameter approx. 14cm at rim'
        ],
        specs: 'Stoneware clay, matte ash glaze. H32cm, diameter 14cm.',
        care: 'Handwash recommended. Dishwasher safe on gentle cycle. Not microwave safe.',
        variants: [
          { id: 'v1', color: 'Ash Grey', hex: '#a0a0a0', images: [] },
          { id: 'v2', color: 'Terracotta', hex: '#c07050', images: [] },
          { id: 'v3', color: 'Cream', hex: '#f0e8d8', images: [] }
        ]
      },
      {
        id: 4,
        name: 'Linen Throw',
        cat: 'textiles',
        price: 195,
        oldPrice: null,
        badge: null,
        rating: 4,
        desc: '100% stonewashed Belgian linen. 130 x 180cm.',
        variants: [
          { id: 'v1', color: 'Natural', hex: '#d4c4a8', images: [] },
          { id: 'v2', color: 'Slate', hex: '#708090', images: [] }
        ]
      },
      {
        id: 5,
        name: 'Wabi-Sabi Mirror',
        cat: 'objects',
        price: 285,
        oldPrice: null,
        badge: 'new',
        rating: 5,
        desc: 'Hand-cut mirror with raw oak frame. 70cm diameter.',
        variants: [{ id: 'v1', color: 'Oak', hex: '#b8860b', images: [] }]
      },
      {
        id: 6,
        name: 'Shaker Chair',
        cat: 'furniture',
        price: 460,
        oldPrice: null,
        badge: null,
        rating: 4,
        desc: 'Solid ash construction. Woven rush seat. Seat height 46cm.',
        variants: [
          { id: 'v1', color: 'Light Ash', hex: '#d4c4a8', images: [] },
          { id: 'v2', color: 'Dark Walnut', hex: '#4a2c0a', images: [] }
        ]
      },
      {
        id: 7,
        name: 'Oxide Table Lamp',
        cat: 'lighting',
        price: 215,
        oldPrice: 265,
        badge: 'sale',
        rating: 5,
        desc: 'Iron-oxide ceramic base with linen shade. H52cm.',
        variants: [
          { id: 'v1', color: 'Rust', hex: '#8b3a1a', images: [] },
          { id: 'v2', color: 'Sage', hex: '#7a9a7a', images: [] }
        ]
      },
      {
        id: 8,
        name: 'Linen Cushion',
        cat: 'textiles',
        price: 89,
        oldPrice: null,
        badge: null,
        rating: 4,
        desc: 'Hand-knotted wool blend, Morocco. 50 x 50cm.',
        features: [
          'Hand-knotted by artisans in Morocco',
          'Wool and cotton blend',
          'Hidden zip closure',
          'Insert not included'
        ],
        specs: '80% wool, 20% cotton. 50 x 50cm.',
        care: 'Dry clean only. Do not tumble dry.',
        variants: [
          { id: 'v1', color: 'Ecru', hex: '#f0e8d8', images: [] },
          { id: 'v2', color: 'Charcoal', hex: '#404040', images: [] }
        ]
      },
      {
        id: 9,
        name: 'Wabi Leather Boot',
        cat: 'footwear',
        price: 420,
        oldPrice: null,
        badge: 'new',
        rating: 5,
        desc: 'Full-grain leather ankle boot with crepe sole. Unisex sizing.',
        features: [
          'Full-grain Italian leather upper',
          'Natural crepe rubber sole',
          'YKK zip closure',
          'Hand-stitched welt',
          'Unstructured last for comfort'
        ],
        specs: 'Full-grain calf leather, crepe sole, brass hardware. Shaft height 15cm.',
        care: 'Apply leather conditioner monthly. Use cedar shoe trees. Avoid prolonged water exposure.',
        variants: [
          { id: 'v1', color: 'Tan', hex: '#c8a060', images: [] },
          { id: 'v2', color: 'Black', hex: '#1a1a1a', images: [] }
        ]
      }
    ]
  };
});
