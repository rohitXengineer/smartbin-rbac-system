// Waste category information and disposal instructions
export const wasteInfo = {
  Plastic: {
    color: 'blue',
    icon: '♻️',
    bin: 'Blue Bin (Recycling)',
    binColor: '#3b82f6',
    recommendations: [
      'Dispose in Blue Recycling Bin',
      'Take plastic bags to grocery store collection points',
      'Drop off at local recycling center'
    ],
    recyclingCenters: 'Find nearest: Check your city\'s recycling website or search "plastic recycling near me"',
    tips: [
      'Rinse containers before recycling',
      'Remove caps and lids',
      'Flatten plastic bottles to save space',
      'Check recycling number on the bottom',
      'Avoid recycling plastic bags - take to grocery store'
    ],
    impact: 'Plastic takes 500 years to decompose. Recycling reduces CO2 emissions by 30%.',
    recyclingProcess: 'Plastic is sorted, cleaned, melted, and reshaped into new products.'
  },
  Paper: {
    color: 'amber',
    icon: '📄',
    bin: 'Blue Bin (Paper Recycling)',
    binColor: '#3b82f6',
    recommendations: [
      'Place in Blue Paper Recycling Bin',
      'Use paper recycling container at office',
      'Drop off at community recycling center'
    ],
    recyclingCenters: 'Most communities have paper recycling bins. Check local guidelines.',
    tips: [
      'Remove staples and paper clips',
      'Keep paper dry and clean',
      'Flatten cardboard boxes',
      'No need to remove stamps or envelopes',
      'Shred sensitive documents'
    ],
    impact: 'Recycling paper saves 70% of energy compared to making new paper.',
    recyclingProcess: 'Paper is pulped, cleaned, and reformed into new paper products.'
  },
  Glass: {
    color: 'emerald',
    icon: '🫙',
    bin: 'Glass Recycling Container (Green)',
    binColor: '#10b981',
    recommendations: [
      'Use designated Glass Recycling Container',
      'Drop off at glass recycling bank',
      'Donate reusable jars to charity shops'
    ],
    recyclingCenters: 'Glass banks are usually located in supermarket parking lots. Search "glass recycling near me".',
    tips: [
      'Rinse glass containers thoroughly',
      'Remove lids and corks',
      'No need to remove labels',
      'Sort by color if required',
      'Donate reusable glass jars'
    ],
    impact: 'Glass is 100% recyclable and can be recycled endlessly without quality loss.',
    recyclingProcess: 'Glass is crushed, melted, and molded into new bottles and jars.'
  },
  Metal: {
    color: 'slate',
    icon: '🔩',
    bin: 'Blue Bin (Metal) / Scrap Yard',
    binColor: '#3b82f6',
    recommendations: [
      'Place clean cans in Blue Recycling Bin',
      'Take scrap metal to local scrap yard',
      'Check for community metal collection events'
    ],
    recyclingCenters: 'Search "scrap metal recycling" or "metal scrap yard" near you.',
    tips: [
      'Rinse aluminum and steel cans',
      'Remove paper labels if possible',
      'Flatten cans to save space',
      'Separate aluminum from steel using a magnet',
      'Donate usable metal items'
    ],
    impact: 'Recycling aluminum saves 95% energy. A recycled can is back on shelf in 60 days.',
    recyclingProcess: 'Metal is sorted, shredded, melted, and cast into ingots.'
  },
  Organic: {
    color: 'green',
    icon: '🌱',
    bin: 'Green Bin ( Compost) / Home Compost',
    binColor: '#22c55e',
    recommendations: [
      'Use Green Bin for food scraps',
      'Start home composting for kitchen waste',
      'Community compost drop-off points available'
    ],
    recyclingCenters: 'Many cities offer green waste composting. Check your municipal website.',
    tips: [
      'Compost food scraps at home',
      'Use green bin for yard waste',
      'Avoid meat in home compost',
      'Chop large items for faster composting',
      'Keep compost balanced with greens and browns'
    ],
    impact: 'Organic waste in landfills produces methane, a potent greenhouse gas.',
    recyclingProcess: 'Organic matter is composted naturally, creating nutrient-rich soil.'
  },
  Cardboard: {
    color: 'orange',
    icon: '📦',
    bin: 'Blue Bin (Cardboard) / Drop-off Point',
    binColor: '#3b82f6',
    recommendations: [
      'Flatten and place in Blue Bin',
      'Use cardboard recycling dumpsters',
      'Take to community recycling center'
    ],
    recyclingCenters: 'Many shopping centers have cardboard compaction bins. Check local options.',
    tips: [
      'Flatten all cardboard boxes',
      'Remove tape and labels',
      'Keep dry - wet cardboard cannot be recycled',
      'Break down large boxes',
      'Stack neatly for pickup'
    ],
    impact: 'Recycling cardboard saves 17 trees per ton and 70% less water.',
    recyclingProcess: 'Cardboard is pulped, pressed, and dried into new cardboard.'
  },
  Trash: {
    color: 'red',
    icon: '🗑️',
    bin: 'Gray/Black Bin (Landfill)',
    binColor: '#6b7280',
    recommendations: [
      'Dispose in regular trash bin as last resort',
      'Look for recycling alternatives first',
      'Check hazardous waste disposal guidelines'
    ],
    recyclingCenters: 'Search "hazardous waste disposal" for items that need special handling.',
    tips: [
      'Minimize trash by reducing consumption',
      'Look for recycling alternatives',
      'Properly dispose of hazardous items at designated centers',
      'Consider upcycling creative projects',
      'Buy products with less packaging'
    ],
    impact: 'The average person produces 4.5 pounds of trash daily.',
    recyclingProcess: 'Non-recyclable waste goes to landfills or incineration plants.'
  }
};

export const getWasteInfo = (wasteType) => {
  return wasteInfo[wasteType] || wasteInfo.Trash;
};
