export interface Pet {
  id: string;
  name: string;
  type: 'dog' | 'cat' | 'other';
  typeText: string;
  breed: string;
  gender: 'male' | 'female';
  genderText: string;
  age: number;
  weight: number;
  avatar: string;
  ownerName: string;
  ownerPhone: string;
  healthNotes?: string;
  dietaryNotes?: string;
  vaccineRecord?: string;
  createdAt: string;
}

export interface FeedingRecord {
  id: string;
  petId: string;
  petName: string;
  date: string;
  time: string;
  mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  mealTypeText: string;
  foodType: string;
  quantity: string;
  checkedIn: boolean;
  checkedInBy?: string;
  checkedInAt?: string;
  notes?: string;
}
