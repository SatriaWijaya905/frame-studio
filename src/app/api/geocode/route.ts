import { NextRequest, NextResponse } from 'next/server';
import { calculateHaversineDistance, STUDIO_COORDINATES, MAX_FREE_HOME_SERVICE_KM } from '@/utils/distance';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const rawAddress = body?.address?.trim();

    if (!rawAddress) {
      return NextResponse.json(
        { success: false, error: 'Alamat rumah tidak boleh kosong.' },
        { status: 400 }
      );
    }

    // Susun query geocoding. Jika belum memuat nama kota, tambahkan penjelas area Malang
    const searchQueries: string[] = [];
    searchQueries.push(rawAddress);

    const hasCity = /malang|surabaya|pasuruan|blitar|batu|jawa timur/i.test(rawAddress);
    if (!hasCity) {
      searchQueries.push(`${rawAddress}, Kota Malang, Jawa Timur, Indonesia`);
      searchQueries.push(`${rawAddress}, Malang, Jawa Timur`);
    } else if (!/indonesia/i.test(rawAddress)) {
      searchQueries.push(`${rawAddress}, Indonesia`);
    }

    let resultLat: number | null = null;
    let resultLon: number | null = null;
    let displayName: string | null = null;

    for (const query of searchQueries) {
      try {
        const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&limit=1&addressdetails=1`;
        const response = await fetch(url, {
          headers: {
            'User-Agent': 'FrameStudioApp/1.0 (contact@framestudio.com)',
            'Accept-Language': 'id,en',
          },
        });

        if (response.ok) {
          const data = await response.json();
          if (Array.isArray(data) && data.length > 0) {
            resultLat = parseFloat(data[0].lat);
            resultLon = parseFloat(data[0].lon);
            displayName = data[0].display_name;
            break;
          }
        }
      } catch (err) {
        console.warn(`Query geocode retry failed for "${query}":`, err);
      }
    }

    // Jika pencarian dengan spesifik belum ketemu, coba hilangkan nomor rumah
    if (resultLat === null || resultLon === null) {
      const simplifiedAddress = rawAddress.replace(/no\.?\s*\d+\w*/gi, '').trim();
      if (simplifiedAddress && simplifiedAddress !== rawAddress) {
        const query = hasCity ? simplifiedAddress : `${simplifiedAddress}, Malang, Jawa Timur`;
        try {
          const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&limit=1`;
          const response = await fetch(url, {
            headers: {
              'User-Agent': 'FrameStudioApp/1.0 (contact@framestudio.com)',
              'Accept-Language': 'id,en',
            },
          });
          if (response.ok) {
            const data = await response.json();
            if (Array.isArray(data) && data.length > 0) {
              resultLat = parseFloat(data[0].lat);
              resultLon = parseFloat(data[0].lon);
              displayName = data[0].display_name;
            }
          }
        } catch (err) {
          console.warn('Fallback geocode query failed:', err);
        }
      }
    }

    if (resultLat === null || resultLon === null || isNaN(resultLat) || isNaN(resultLon)) {
      return NextResponse.json({
        success: false,
        error: 'Alamat tidak ditemukan oleh sistem peta. Mohon perjelas nama jalan, kelurahan, kecamatan, atau kota Anda (contoh: Jl. Soekarno Hatta, Lowokwaru, Malang).',
      });
    }

    // Hitung jarak Haversine dari studio
    const distanceKm = calculateHaversineDistance(
      STUDIO_COORDINATES.lat,
      STUDIO_COORDINATES.lon,
      resultLat,
      resultLon
    );

    const isWithinRadius = distanceKm <= MAX_FREE_HOME_SERVICE_KM;

    return NextResponse.json({
      success: true,
      distanceKm,
      isWithinRadius,
      lat: resultLat,
      lon: resultLon,
      formattedAddress: displayName || rawAddress,
    });
  } catch (error) {
    console.error('Geocoding API Exception:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Gagal melakukan geocoding alamat. Silakan periksa koneksi internet Anda atau perjelas alamat rumah.',
      },
      { status: 500 }
    );
  }
}
