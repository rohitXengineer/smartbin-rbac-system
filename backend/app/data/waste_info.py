"""
Waste Information Data - Recycling instructions and tips
"""

WASTE_INFO = {
    "Plastic": {
        "color": "blue",
        "icon": "♻️",
        "tips": [
            "Rinse containers before recycling",
            "Remove caps and lids",
            "Flatten plastic bottles to save space",
            "Check recycling number on the bottom",
            "Avoid recycling plastic bags - take to grocery store"
        ],
        "impact": "Plastic takes 500 years to decompose. Recycling reduces CO2 emissions by 30%.",
        "recyclingProcess": "Plastic is sorted, cleaned, melted, and reshaped into new products.",
        "disposalLocation": "Blue recycling bin",
        "alternatives": ["Use reusable bags", "Choose products with minimal packaging", "Buy in bulk"]
    },
    "Paper": {
        "color": "amber",
        "icon": "📄",
        "tips": [
            "Remove staples and paper clips",
            "Keep paper dry and clean",
            "Flatten cardboard boxes",
            "No need to remove stamps or envelopes",
            "Shred sensitive documents"
        ],
        "impact": "Recycling paper saves 70% of energy compared to making new paper.",
        "recyclingProcess": "Paper is pulped, cleaned, and reformed into new paper products.",
        "disposalLocation": "Blue recycling bin",
        "alternatives": ["Go paperless when possible", "Use both sides of paper", "Repurpose old paper"]
    },
    "Glass": {
        "color": "emerald",
        "icon": "🫙",
        "tips": [
            "Rinse glass containers thoroughly",
            "Remove lids and corks",
            "No need to remove labels",
            "Sort by color if required",
            "Donate reusable glass jars"
        ],
        "impact": "Glass is 100% recyclable and can be recycled endlessly without quality loss.",
        "recyclingProcess": "Glass is crushed, melted, and molded into new bottles and jars.",
        "disposalLocation": "Glass recycling container",
        "alternatives": ["Use reusable containers", "Buy glass over plastic", "Donate jars"]
    },
    "Metal": {
        "color": "slate",
        "icon": "🔩",
        "tips": [
            "Rinse aluminum and steel cans",
            "Remove paper labels if possible",
            "Flatten cans to save space",
            "Separate aluminum from steel using a magnet",
            "Donate usable metal items"
        ],
        "impact": "Recycling aluminum saves 95% energy. A recycled can is back on shelf in 60 days.",
        "recyclingProcess": "Metal is sorted, shredded, melted, and cast into ingots.",
        "disposalLocation": "Blue recycling bin (cans) / Scrap metal dealer",
        "alternatives": ["Buy products with less metal packaging", "Use reusable metal containers"]
    },
    "Organic": {
        "color": "green",
        "icon": "🌱",
        "tips": [
            "Compost food scraps at home",
            "Use green bin for yard waste",
            "Avoid meat in home compost",
            "Chop large items for faster composting",
            "Keep compost balanced with greens and browns"
        ],
        "impact": "Organic waste in landfills produces methane, a potent greenhouse gas.",
        "recyclingProcess": "Organic matter is composted naturally, creating nutrient-rich soil.",
        "disposalLocation": "Green bin / Home compost",
        "alternatives": ["Start a compost pile", "Community garden composting", "Green waste pickup"]
    },
    "Cardboard": {
        "color": "orange",
        "icon": "📦",
        "tips": [
            "Flatten all cardboard boxes",
            "Remove tape and labels",
            "Keep dry - wet cardboard cannot be recycled",
            "Break down large boxes",
            "Stack neatly for pickup"
        ],
        "impact": "Recycling cardboard saves 17 trees per ton and 70% less water.",
        "recyclingProcess": "Cardboard is pulped, pressed, and dried into new cardboard.",
        "disposalLocation": "Blue recycling bin",
        "alternatives": ["Reuse boxes for storage", "Compost broken down cardboard", "Donate boxes"]
    },
    "Trash": {
        "color": "red",
        "icon": "🗑️",
        "tips": [
            "Minimize trash by reducing consumption",
            "Look for recycling alternatives",
            "Properly dispose of hazardous items at designated centers",
            "Consider upcycling creative projects",
            "Buy products with less packaging"
        ],
        "impact": "The average person produces 4.5 pounds of trash daily.",
        "recyclingProcess": "Non-recyclable waste goes to landfills or incineration plants.",
        "disposalLocation": "Regular trash bin",
        "alternatives": ["Reduce consumption", "Buy sustainable products", "Start a zero-waste journey"]
    }
}

def get_waste_info(waste_type: str) -> dict:
    """Get waste information for a given waste type"""
    return WASTE_INFO.get(waste_type, WASTE_INFO["Trash"])

def get_all_waste_types() -> list:
    """Get list of all supported waste types"""
    return list(WASTE_INFO.keys())
