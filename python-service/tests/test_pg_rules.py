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


def test_rejects_non_delhi_ncr_city():
    req = PgValidationRequest(
        property_type="PG",
        city="Mumbai",
        title="Andheri Boys PG",
        description="Clean PG rooms with WiFi and meals.",
        pg_only_confirmed=True,
        sharing_options=[
            SharingValidationItem(sharing_type="DOUBLE", monthly_rent=12500, total_beds=10, available_beds=2)
        ],
    )
    res = validate_pg_listing(req)
    assert res.valid is False
    assert any("Delhi NCR" in err for err in res.errors)


def test_rejects_flat_or_bhk_or_sale():
    req = PgValidationRequest(
        property_type="PG",
        city="Gurugram",
        title="Spacious 2BHK Flat for Rent near Cyber City",
        description="Full house available for family or bachelors.",
        pg_only_confirmed=True,
        sharing_options=[
            SharingValidationItem(sharing_type="SINGLE", monthly_rent=18000, total_beds=2, available_beds=2)
        ],
    )
    res = validate_pg_listing(req)
    assert res.valid is False
    assert any("BHK" in err or "Flat" in err or "Full-house" in err for err in res.errors)


def test_rejects_invalid_property_type():
    req = PgValidationRequest(
        property_type="FLAT",
        city="Noida",
        title="Nice Room",
        description="Clean stay",
        pg_only_confirmed=True,
        sharing_options=[
            SharingValidationItem(sharing_type="DOUBLE", monthly_rent=8000, total_beds=10, available_beds=2)
        ],
    )
    res = validate_pg_listing(req)
    assert res.valid is False


def test_haversine_meerut_distance():
    # MIET Modipuram to CCS University ~ 12 km
    dist = haversine_km(29.0715, 77.6416, 28.9708, 77.7412)
    assert 12.0 <= dist <= 17.0
    assert estimate_walk_minutes(1.0) == 13
