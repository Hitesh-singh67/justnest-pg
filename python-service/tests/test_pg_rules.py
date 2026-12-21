from validators import PgValidationRequest, SharingValidationItem, validate_pg_listing
from geo import haversine_km, estimate_walk_minutes


def test_accepts_valid_pg_listing():
    req = PgValidationRequest(
        property_type="PG",
        city="Meerut",
        title="Scholar's Den Boys PG near MIET Meerut",
        description="Clean PG rooms with home-style meals, WiFi, and study desks.",
        pg_only_confirmed=True,
        sharing_options=[
            SharingValidationItem(sharing_type="DOUBLE", monthly_rent=7500, total_beds=20, available_beds=4)
        ],
    )
    res = validate_pg_listing(req)
    assert res.valid is True
    assert res.errors == []


def test_accepts_pan_india_apartment_and_independent_house():
    apt = PgValidationRequest(
        property_type="APARTMENT",
        city="Bengaluru",
        title="Verdant 2BHK Designer Apartment in Indiranagar",
        description="Sunlit furnished 2BHK apartment near 100ft Road Metro with modular kitchen.",
        pg_only_confirmed=True,
        sharing_options=[
            SharingValidationItem(sharing_type="TWO_BHK", monthly_rent=38000, total_beds=2, available_beds=1)
        ],
    )
    house = PgValidationRequest(
        property_type="INDEPENDENT_HOUSE",
        city="Mumbai",
        title="Sea-Breeze Independent House & Villa in Bandra West",
        description="Private garden independent house with 3 bedrooms and terrace lounge.",
        pg_only_confirmed=True,
        sharing_options=[
            SharingValidationItem(sharing_type="THREE_BHK", monthly_rent=85000, total_beds=1, available_beds=1)
        ],
    )
    assert validate_pg_listing(apt).valid is True
    assert validate_pg_listing(house).valid is True


def test_rejects_sale_or_commercial_or_plot():
    req = PgValidationRequest(
        property_type="APARTMENT",
        city="Pune",
        title="Luxury Apartment for Sale in Koregaon Park",
        description="Prime commercial space and open plot available immediately.",
        pg_only_confirmed=True,
        sharing_options=[
            SharingValidationItem(sharing_type="TWO_BHK", monthly_rent=28000, total_beds=1, available_beds=1)
        ],
    )
    res = validate_pg_listing(req)
    assert res.valid is False
    assert any("sale" in err.lower() or "commercial" in err.lower() or "plot" in err.lower() for err in res.errors)


def test_rejects_invalid_property_type():
    req = PgValidationRequest(
        property_type="PLOT",
        city="Noida",
        title="Corner Residential Plot",
        description="Clean gated land",
        pg_only_confirmed=True,
        sharing_options=[
            SharingValidationItem(sharing_type="SINGLE", monthly_rent=8000, total_beds=1, available_beds=1)
        ],
    )
    res = validate_pg_listing(req)
    assert res.valid is False


def test_haversine_meerut_distance():
    dist = haversine_km(29.0715, 77.6416, 28.9708, 77.7412)
    assert 12.0 <= dist <= 17.0
    assert estimate_walk_minutes(1.0) == 13
