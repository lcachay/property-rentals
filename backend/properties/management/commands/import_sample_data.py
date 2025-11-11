import sqlite3
from decimal import Decimal
from datetime import datetime
from django.core.management.base import BaseCommand
from django.contrib.gis.geos import Point
from properties.models import (
    Property,
    PropertyAmenity,
    PricingRule,
    Booking,
    PropertyImage
)


class Command(BaseCommand):
    help = 'Import data from sample-data.db SQLite database to PostgreSQL with PostGIS'

    def add_arguments(self, parser):
        parser.add_argument(
            '--db-path',
            type=str,
            default='sample-data.db',
            help='Path to the SQLite database file (default: sample-data.db in project root)'
        )
        parser.add_argument(
            '--clear',
            action='store_true',
            help='Clear existing data before importing'
        )

    def handle(self, *args, **options):
        db_path = options['db_path']
        clear_data = options['clear']

        try:
            # Connect to SQLite database
            conn = sqlite3.connect(db_path)
            conn.row_factory = sqlite3.Row  # Access columns by name
            cursor = conn.cursor()

            if clear_data:
                self.stdout.write(self.style.WARNING('Clearing existing data...'))
                PropertyImage.objects.all().delete()
                Booking.objects.all().delete()
                PricingRule.objects.all().delete()
                PropertyAmenity.objects.all().delete()
                Property.objects.all().delete()
                self.stdout.write(self.style.SUCCESS('Existing data cleared.'))

            # Import properties
            self.stdout.write('Importing properties...')
            cursor.execute('SELECT * FROM properties')
            properties_map = {}  # Map old IDs to new objects
            
            for row in cursor.fetchall():
                # Create Point geometry from latitude and longitude
                # PostGIS Point format: Point(longitude, latitude)
                location = Point(float(row['longitude']), float(row['latitude']), srid=4326)
                
                property_obj = Property.objects.create(
                    name=row['name'],
                    description=row['description'],
                    property_type=row['property_type'],
                    address=row['address'],
                    city=row['city'],
                    country=row['country'],
                    location=location,
                    bedrooms=row['bedrooms'],
                    bathrooms=Decimal(str(row['bathrooms'])),
                    max_guests=row['max_guests'],
                    base_price_per_night=Decimal(str(row['base_price_per_night'])),
                    currency=row['currency'],
                )
                properties_map[row['id']] = property_obj
                self.stdout.write(f'  ✓ Imported: {property_obj.name}')

            self.stdout.write(self.style.SUCCESS(f'Imported {len(properties_map)} properties.'))

            # Import property amenities
            self.stdout.write('Importing property amenities...')
            cursor.execute('SELECT * FROM property_amenities')
            amenity_count = 0
            
            for row in cursor.fetchall():
                property_obj = properties_map.get(row['property_id'])
                if property_obj:
                    PropertyAmenity.objects.create(
                        property=property_obj,
                        amenity=row['amenity']
                    )
                    amenity_count += 1
            
            self.stdout.write(self.style.SUCCESS(f'Imported {amenity_count} amenities.'))

            # Import pricing rules
            self.stdout.write('Importing pricing rules...')
            cursor.execute('SELECT * FROM pricing_rules')
            pricing_count = 0
            
            for row in cursor.fetchall():
                property_obj = properties_map.get(row['property_id'])
                if property_obj:
                    PricingRule.objects.create(
                        property=property_obj,
                        start_date=row['start_date'],
                        end_date=row['end_date'],
                        price_multiplier=Decimal(str(row['price_multiplier']))
                    )
                    pricing_count += 1
            
            self.stdout.write(self.style.SUCCESS(f'Imported {pricing_count} pricing rules.'))

            # Import bookings
            self.stdout.write('Importing bookings...')
            cursor.execute('SELECT * FROM bookings')
            booking_count = 0
            
            for row in cursor.fetchall():
                property_obj = properties_map.get(row['property_id'])
                if property_obj:
                    Booking.objects.create(
                        property=property_obj,
                        check_in=row['check_in'],
                        check_out=row['check_out'],
                        guest_name=row['guest_name'],
                        guest_email=row['guest_email'],
                        total_price=Decimal(str(row['total_price'])) if row['total_price'] else None,
                        status=row['status']
                    )
                    booking_count += 1
            
            self.stdout.write(self.style.SUCCESS(f'Imported {booking_count} bookings.'))

            # Import property images
            self.stdout.write('Importing property images...')
            cursor.execute('SELECT * FROM property_images')
            image_count = 0
            
            for row in cursor.fetchall():
                property_obj = properties_map.get(row['property_id'])
                if property_obj:
                    PropertyImage.objects.create(
                        property=property_obj,
                        image_url=row['image_url'],
                        is_primary=bool(row['is_primary'])
                    )
                    image_count += 1
            
            self.stdout.write(self.style.SUCCESS(f'Imported {image_count} images.'))

            # Close connection
            conn.close()

            # Summary
            self.stdout.write(self.style.SUCCESS('\n' + '='*50))
            self.stdout.write(self.style.SUCCESS('Data import completed successfully!'))
            self.stdout.write(self.style.SUCCESS('='*50))
            self.stdout.write(f'Properties: {len(properties_map)}')
            self.stdout.write(f'Amenities: {amenity_count}')
            self.stdout.write(f'Pricing Rules: {pricing_count}')
            self.stdout.write(f'Bookings: {booking_count}')
            self.stdout.write(f'Images: {image_count}')

        except sqlite3.Error as e:
            self.stdout.write(self.style.ERROR(f'SQLite error: {e}'))
        except Exception as e:
            self.stdout.write(self.style.ERROR(f'Error: {e}'))
            import traceback
            traceback.print_exc()
