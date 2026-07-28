export default function BookingMontage() {
  const features = [
    'Private 8-acre setting near the Village',
    'Four-season hot tub and pond views',
    '5 bedrooms for up to 12 guests',
    'Two living rooms, fireplace, and game space',
    'Minutes to Holiday Valley and HoliMont'
  ];
  return <div className="booking-montage">
    <div className="montage-grid">
      <img className="montage-large" src="/photos/photo-08.jpg" alt="Sunset over the pond at The Maples" />
      <img src="/photos/tour/dining.jpg" alt="Dining room at The Maples" />
      <img src="/photos/tour/hot-tub.jpg" alt="Hot tub at The Maples" />
      <img src="/photos/tour/living-room.jpg" alt="Living room at The Maples" />
      <img src="/photos/tour/bedroom-1.jpg" alt="Bedroom at The Maples" />
    </div>
    <div className="feature-panel">
      <div className="eyebrow">Why guests book direct</div>
      <h3>Everything your group needs, in one private Ellicottville retreat.</h3>
      <ul>{features.map(feature => <li key={feature}>{feature}</li>)}</ul>
      <small>These photos and key features are easy to edit later in <code>BookingMontage.js</code>.</small>
    </div>
  </div>;
}
