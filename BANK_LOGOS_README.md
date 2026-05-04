# How to Add Real Bank Logos

## Step 1: Create Assets Folder
Create this folder structure:
```
MoneySaving/
├── assets/
│   └── banks/
│       ├── bdo.png
│       ├── pnb.png
│       ├── bpi.png
│       ├── metrobank.png
│       └── ... (add all bank logos)
```

## Step 2: Download Bank Logos
- Get PNG logos from official bank websites
- Recommended size: 100x100 pixels (square)
- Use transparent background if possible
- Rename to lowercase: bdo.png, pnb.png, etc.

## Step 3: Update Constants
In `src/context/AppContext.js`, update the BANKS constant:

```javascript
export const BANKS = {
  BDO: { 
    name: 'BDO Unibank', 
    code: 'BDO', 
    color: '#0047AB', 
    country: 'PH',
    logo: require('../../assets/banks/bdo.png')  // Add this line
  },
  PNB: { 
    name: 'PNB', 
    code: 'PNB', 
    color: '#003366', 
    country: 'PH',
    logo: require('../../assets/banks/pnb.png')  // Add this line
  },
  // ... do this for all banks
};
```

## Step 4: Update Card Display
In `src/screens/CardsScreen.js` and `src/screens/HomeDashboard.js`, 
replace the colored circle with an Image component:

```javascript
// Instead of:
<View style={[styles.bankIcon, { backgroundColor: bank?.color }]}>
  <Text style={styles.bankIconText}>{getBankInitials(code)}</Text>
</View>

// Use:
<Image 
  source={bank?.logo} 
  style={{ width: 40, height: 40, borderRadius: 8 }}
  resizeMode="contain"
/>
```

## Quick Test
1. Add one logo first (e.g., bdo.png)
2. Update only BDO in BANKS constant
3. Test the app
4. If it works, add the rest

## Note
- Make sure to add `import { Image } from 'react-native'`
- If a logo is missing, the app will show the colored circle as fallback
