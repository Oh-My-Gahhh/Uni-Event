import { Atom, Calculator, Code2, Dna, FlaskConical, Globe2, Landmark, Orbit } from 'lucide-react';

// Each question: [question, correct, wrong, wrong, explanation]
export const TOPICS = [
  { id: 'maths', title: 'Mathematics', icon: Calculator, color: 'bg-indigo-600', q: [
    ['What is 12²?', '144', '124', '154', '12 × 12 = 144.'],
    ['Angles of a triangle add up to?', '180°', '90°', '360°', 'True for any flat triangle.'],
    ['Solve 3x = 21', '7', '6', '18', 'Divide both sides by 3.']] },
  { id: 'physics', title: 'Physics', icon: Atom, color: 'bg-sky-600', q: [
    ['SI unit of force?', 'Newton', 'Joule', 'Watt', 'Force = mass × acceleration.'],
    ['Which travels fastest?', 'Light', 'Sound', 'A jet', 'Light moves about 300,000 km/s in vacuum.'],
    ['V = I × ?', 'R', 'P', 'Q', 'This is Ohm’s law.']] },
  { id: 'chemistry', title: 'Chemistry', icon: FlaskConical, color: 'bg-emerald-600', q: [
    ['Symbol for sodium?', 'Na', 'So', 'S', 'From the Latin natrium.'],
    ['pH of pure water at 25 °C?', '7', '0', '14', 'It is neutral.'],
    ['Most abundant gas in air?', 'Nitrogen', 'Oxygen', 'Carbon dioxide', 'About 78% of air.']] },
  { id: 'biology', title: 'Biology', icon: Dna, color: 'bg-rose-600', q: [
    ['Powerhouse of the cell?', 'Mitochondria', 'Nucleus', 'Ribosome', 'It releases energy as ATP.'],
    ['Plants take in which gas for photosynthesis?', 'Carbon dioxide', 'Oxygen', 'Hydrogen', 'They release oxygen.'],
    ['Which blood cells fight infection?', 'White cells', 'Red cells', 'Platelets', 'They are part of immunity.']] },
  { id: 'coding', title: 'Coding', icon: Code2, color: 'bg-violet-600', q: [
    ['What does HTML describe?', 'Page structure', 'Database tables', 'Server hardware', 'CSS handles styling.'],
    ['First index of an array in JavaScript?', '0', '1', '-1', 'Arrays are zero-indexed.'],
    ['Which is a loop?', 'for', 'if', 'const', 'for repeats a block.']] },
  { id: 'space', title: 'Space', icon: Orbit, color: 'bg-slate-700', q: [
    ['Largest planet?', 'Jupiter', 'Saturn', 'Neptune', 'It is over twice as massive as the rest combined.'],
    ['Closest star to Earth?', 'The Sun', 'Sirius', 'Proxima Centauri', 'The Sun is a star.'],
    ['The Red Planet is?', 'Mars', 'Venus', 'Mercury', 'Iron oxide colours it.']] },
  { id: 'geography', title: 'Geography', icon: Globe2, color: 'bg-teal-600', q: [
    ['Capital of Australia?', 'Canberra', 'Sydney', 'Melbourne', 'A planned capital.'],
    ['Largest ocean?', 'Pacific', 'Atlantic', 'Indian', 'It covers about a third of Earth.'],
    ['Longest river in India?', 'Ganga', 'Yamuna', 'Narmada', 'It flows about 2,500 km.']] },
  { id: 'history', title: 'History', icon: Landmark, color: 'bg-amber-600', q: [
    ['India became independent in?', '1947', '1950', '1942', 'On 15 August 1947.'],
    ['Who built the Taj Mahal?', 'Shah Jahan', 'Akbar', 'Babur', 'In memory of Mumtaz Mahal.'],
    ['India’s Constitution took effect in?', '1950', '1947', '1952', 'On 26 January 1950.']] },
];
