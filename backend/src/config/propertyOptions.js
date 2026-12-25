// Edit this file to maintain the available property amenities and locations.
// This is intentionally kept separate, similar to Laravel language/config files.
export const propertyAmenities = [
    '24x7 Security', 'Air Conditioning', 'Balcony', 'CCTV', 'Clubhouse',
    'Covered Parking', 'Garden', 'Gym', 'Lift', 'Power Backup', 'Swimming Pool',
    'Visitor Parking', 'Water Supply', 'Wi-Fi', 'Children’s Play Area', 'Gated Community'
];

export const propertyLocations = {
    states: {
        Kerala: {
            districts: {
                'Alappuzha': ['Alappuzha', 'Cherthala', 'Haripad', 'Kayamkulam', 'Mavelikkara'],
                'Ernakulam': ['Kochi', 'Kakkanad', 'Aluva', 'Angamaly', 'Perumbavoor', 'Muvattupuzha', 'North Paravur', 'Thrippunithura'],
                'Idukki': ['Thodupuzha', 'Munnar', 'Adimali', 'Kattappana', 'Nedumkandam', 'Painavu'],
                'Kannur': ['Kannur', 'Thalassery', 'Payyannur', 'Taliparamba', 'Mattannur'],
                'Kasaragod': ['Kasaragod', 'Kanhangad', 'Nileshwar', 'Uppala'],
                'Kollam': ['Kollam', 'Karunagappally', 'Kottarakkara', 'Punalur', 'Paravur'],
                'Kottayam': ['Kottayam', 'Changanassery', 'Pala', 'Vaikom', 'Ettumanoor', 'Erattupetta'],
                'Kozhikode': ['Kozhikode', 'Vatakara', 'Koyilandy', 'Feroke', 'Ramanattukara'],
                'Malappuram': ['Malappuram', 'Manjeri', 'Tirur', 'Ponnani', 'Perinthalmanna', 'Kottakkal', 'Nilambur'],
                'Palakkad': ['Palakkad', 'Ottapalam', 'Shoranur', 'Chittur', 'Mannarkkad'],
                'Pathanamthitta': ['Pathanamthitta', 'Thiruvalla', 'Adoor', 'Pandalam', 'Ranni'],
                'Thiruvananthapuram': ['Thiruvananthapuram', 'Neyyattinkara', 'Attingal', 'Varkala', 'Nedumangad'],
                'Thrissur': ['Thrissur', 'Chalakudy', 'Guruvayur', 'Kodungallur', 'Irinjalakuda', 'Kunnamkulam'],
                'Wayanad': ['Kalpetta', 'Sulthan Bathery', 'Mananthavady', 'Meppadi']
            }
        }
    }
};
