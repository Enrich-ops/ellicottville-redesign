'use client';

import { useMemo, useState } from 'react';

const floors = {
  first: {
    label: '1st Floor',
    plan: '/floor-plans/first-floor.png',
    rooms: [
      { id: 'lounge', name: 'Lounge Room', x: 18, y: 28, photo: '/photos/rooms/lounge-2022-5.jpg', text: 'A relaxed gathering space for movies, games, and unwinding after the slopes.' },
      { id: 'kitchen-service', name: 'Kitchenette + Service Zone', x: 34, y: 63, photo: '/photos/rooms/59-59cacd3b-b33c-409a-94e5-8b1fb9e38110.avif', text: 'Helpful prep and service space near the stair and lower gathering areas.' },
      { id: 'bath-one', name: 'Full Bathroom', x: 50, y: 23, photo: '/photos/rooms/1d-1d446e53-441e-491a-be63-76911424a62e.avif', text: 'One of the home’s full bathrooms, positioned near the first-floor bedrooms.' },
      { id: 'bath-two', name: 'Full Bathroom', x: 64, y: 23, photo: '/photos/rooms/89-89de3888-8638-4aa3-a259-66d352f2b0e4.avif', text: 'A second full bath keeps group stays easy and comfortable.' },
      { id: 'bed-one', name: 'Bedroom', x: 58, y: 75, photo: '/photos/tour/bedroom-3.jpg', text: 'Comfortable sleeping space with quick access to the central hall.' },
      { id: 'bed-two', name: 'Bedroom', x: 73, y: 75, photo: '/photos/tour/bedroom-5.jpg', text: 'A cozy bedroom for guests who want privacy and easy access to shared spaces.' },
      { id: 'bunk-room', name: 'Bedroom Wing', x: 91, y: 58, photo: '/photos/tour/bedroom-4.jpg', text: 'A larger bedroom zone on the far side of the floor plan.' },
      { id: 'entry-doorway', name: 'Entry Doorway', x: 30, y: 51, photo: '/photos/rooms/0a-0a7592b1-0a43-438f-bb98-c4a9b900cc9a.avif', text: 'The doorway and transition area near the lounge, giving guests an easy sense of arrival and flow.' }
    ]
  },
  second: {
    label: '2nd Floor',
    plan: '/floor-plans/second-floor.png',
    rooms: [
      { id: 'upper-bedroom', name: 'Bedroom', x: 12, y: 21, photo: '/photos/tour/bedroom-1.jpg', text: 'A quiet upstairs bedroom tucked away from the main living space.' },
      { id: 'twin-bedroom', name: 'Bedroom', x: 12, y: 61, photo: '/photos/tour/bedroom-2.jpg', text: 'Flexible sleeping space for family or friends.' },
      { id: 'upstairs-bath', name: 'Bathroom', x: 29, y: 20, photo: '/photos/rooms/43-43ee2cef-269c-4b64-b99d-a05b87278494.avif', text: 'Convenient upstairs bath near the bedrooms and hall.' },
      { id: 'main-kitchen', name: 'Kitchen', x: 48, y: 20, photo: '/photos/rooms/kitchen-2022-1.jpg', text: 'The main kitchen connects directly to dining and the open living area.' },
      { id: 'dining', name: 'Dining Area', x: 45, y: 61, photo: '/photos/tour/dining.jpg', text: 'A long dining table for shared meals, planning ski days, and late-night cards.' },
      { id: 'game-table', name: 'Dining + Kitchen Gathering Area', x: 59, y: 62, photo: '/photos/rooms/dining-kitchen-2022-9.jpg', text: 'A bright vaulted gathering zone with dining space, exposed beams, and the kitchen close by.' },
      { id: 'living', name: 'Main Living Room', x: 79, y: 50, photo: '/photos/tour/living-room.jpg', text: 'The heart of the upstairs: open, social, and made for gathering.' },
      { id: 'fireplace', name: 'Fireplace / Media Corner', x: 96, y: 66, photo: '/photos/tour/living-room-4.jpg', text: 'A warm corner for après-ski nights and relaxed mornings.' },
      { id: 'deck', name: 'Deck / Balcony', x: 47, y: 90, photo: '/photos/rooms/d5-d54637b2-3e5b-4c4b-ba0e-3ab22a1d9366.avif', text: 'Step outside for fresh air, pond views, and quiet Ellicottville moments.' }
    ]
  }
};

export default function InteractiveFloorPlans() {
  const [floorKey, setFloorKey] = useState('second');
  const floor = floors[floorKey];
  const [activeId, setActiveId] = useState(floor.rooms[0].id);
  const active = useMemo(() => floor.rooms.find(room => room.id === activeId) || floor.rooms[0], [floor, activeId]);

  function switchFloor(key) {
    setFloorKey(key);
    setActiveId(floors[key].rooms[0].id);
  }

  return <section id="floor-plans" className="section floor-plan-section">
    <div className="eyebrow">Interactive floor plans</div>
    <h2>Explore the layout before you arrive.</h2>
    <p className="lead">Click any glowing room marker to see the space, the photo, and what guests use it for. This turns the floor plans into a visual house tour instead of a flat image.</p>
    <div className="floor-tabs">
      {Object.entries(floors).map(([key, value]) => <button key={key} className={key === floorKey ? 'active' : ''} onClick={() => switchFloor(key)}>{value.label}</button>)}
    </div>
    <div className="floor-plan-experience">
      <div className="plan-card">
        <img loading="lazy" src={floor.plan} alt={`${floor.label} floor plan`} />
        {floor.rooms.map((room, index) => <button
          key={room.id}
          className={`room-pin ${room.id === active.id ? 'active' : ''}`}
          style={{ left: `${room.x}%`, top: `${room.y}%` }}
          onClick={() => setActiveId(room.id)}
          aria-label={`Show ${room.name}`}
        ><span>{index + 1}</span></button>)}
      </div>
      <aside className="room-detail-card">
        <img loading="lazy" src={active.photo} alt={active.name} />
        <div>
          <span>{floor.label}</span>
          <h3>{active.name}</h3>
          <p>{active.text}</p>
          <div className="room-chip-row">
            {floor.rooms.map((room, index) => <button key={room.id} className={room.id === active.id ? 'active' : ''} onClick={() => setActiveId(room.id)}>{index + 1}</button>)}
          </div>
        </div>
      </aside>
    </div>
  </section>;
}
