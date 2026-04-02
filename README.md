# Google Pay Split Expense Analyzer

A static web utility to analyze and visualize Google Pay group expenses from your Google Takeout data.

## Features

- 📤 **Upload JSON**: Import your Google Takeout `Group_expenses.json` file
- 🔍 **Filter Expenses**: By group, date range, and state (ongoing/closed)
- 📊 **Dynamic Table**: All group members display as columns with their share amounts
- 📥 **Export Data**: Download results as PDF or CSV
- 💾 **Smart Memory**: Remembers your last selected group using localStorage
- 📱 **Responsive Design**: Works on desktop, tablet, and mobile devices

## Getting Started

### Option 1: GitHub Pages (Free Hosting)

1. **Fork or Clone this Repository**
   ```bash
   git clone https://github.com/yourusername/gpay-split-analyzer.git
   cd gpay-split-analyzer
   ```

2. **Enable GitHub Pages**
   - Go to repository Settings → Pages
   - Select Branch: `main` (or master), Folder: `/ (root)`
   - Save
   - Your site will be available at: `https://yourusername.github.io/gpay-split-analyzer`

3. **Access the App**
   - Open your GitHub Pages URL in a browser
   - Upload your `Group_expenses.json` file and start analyzing!

### Option 2: Netlify (Even Easier)

1. **Deploy Directly**
   - Go to [Netlify Drop](https://app.netlify.com/drop)
   - Drag and drop your project folder
   - Your site is live instantly!

2. **With Git Integration**
   - Push to GitHub/GitLab
   - Connect Netlify to your repo
   - Auto-deploys on every push

### Option 3: Local Development

1. **Clone the Repository**
   ```bash
   git clone https://github.com/yourusername/gpay-split-analyzer.git
   cd gpay-split-analyzer
   ```

2. **Open in Browser**
   - Open `index.html` directly in your browser
   - Or use a local server:
     ```bash
     # Python 3
     python -m http.server 8000
     
     # Python 2
     python -m SimpleHTTPServer 8000
     
     # Node.js (with http-server)
     npx http-server
     ```
   - Visit: `http://localhost:8000`

## How to Use

### Step 1: Download Your Google Pay Data from Google Takeout

#### Detailed Instructions:

1. **Open Google Takeout**
   - Go to [https://takeout.google.com/](https://takeout.google.com/)
   - Sign in with your Google account (the one with your Google Pay group expenses)

2. **Select Google Pay**
   - You'll see a list of Google services with checkboxes
   - Scroll down to find **"Google Pay"** (or "Google Pay Split" on some accounts)
   - Make sure it's the only one checked (or check just the services you want)
   - Click "Next Step"

3. **Choose Export Settings**
   - **File type**: Select **"JSON"** (recommended for this tool)
   - **Frequency**: "Send download link via email" or "Export once"
   - **Size preference**: Choose your preferred size (usually doesn't matter)
   - Click "Create Export"

4. **Wait for Export to Complete**
   - Google will prepare your data (this may take a few minutes to hours)
   - You'll receive an email with a download link
   - Or check your Takeout page for the download

5. **Download the ZIP File**
   - Click the download link in the email or on Takeout page
   - A `.zip` file will be downloaded (usually `takeout-xxxxx.zip`)

6. **Extract the ZIP File**
   - **Windows**: Right-click the ZIP → "Extract All" → Choose a folder
   - **Mac**: Double-click the ZIP file (automatically extracts)
   - **Linux**: `unzip takeout-xxxxx.zip`

7. **Find `Group_expenses.json`**
   - Navigate to the extracted folder
   - Look for the path: `Takeout/Google Pay/Group_expenses.json`
   - This is the file you'll upload to the app

#### ⚠️ Important Notes:
- Make sure you're logged into the **correct Google account** that has your group expenses
- If you see multiple accounts, choose the right one
- The export may contain large amounts of data (could be hundreds of MB)
- Keep your downloaded data secure (it contains financial information)

---

### Step 2: Upload & Filter
1. Open the web app
2. Click "Choose JSON File" and select `Group_expenses.json`
3. Select a group from the dropdown
4. (Optional) Set date range or include closed groups
5. Click "Apply Filters"

### Step 3: Review & Export
1. Review the filtered expenses in the table
2. Export as **PDF** (formatted report) or **CSV** (Excel-compatible)
3. All members appear as columns for easy analysis

## Features Explained

### Filters
- **Group**: Select which group to analyze
- **Date Range**: Filter by creation date (optional)
- **Include Closed Groups**: Toggle to show/hide completed groups

### Table Columns
- **Creation Date**: When the expense was created
- **Creator**: Who created the expense
- **Title**: Description of the expense
- **Total Amount**: Total cost of the expense
- **[Member Names]**: Individual share amounts (0 or blank if not in the split)

### Export Options
- **PDF**: Professional formatted report with filters applied (landscape orientation)
- **CSV**: Excel/Sheets compatible file with all details

### Table Totals
- **TOTAL Row**: Automatically calculated sum of each member's expenses across all filtered results
- Shows how much each person was involved in the selected group's expenses

## Quick Reference: Google Takeout Download

| Step | Action |
|------|--------|
| 1 | Go to [takeout.google.com](https://takeout.google.com/) |
| 2 | Find "Google Pay" and check only that service |
| 3 | Select "JSON" format |
| 4 | Click "Create Export" |
| 5 | Wait for email with download link |
| 6 | Download and extract the ZIP file |
| 7 | Find `Group_expenses.json` inside the extracted folder |
| 8 | Upload to this app |

## Requirements

- Modern web browser (Chrome, Firefox, Safari, Edge)
- Google Takeout `Group_expenses.json` file
- No server or installation required!

## Browser Compatibility

- ✅ Chrome 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Edge 90+
- ✅ Mobile browsers (iOS Safari, Chrome Android)

## File Structure

```
gpay-split-analyzer/
├── index.html       # Main page UI
├── app.js           # Core application logic
├── styles.css       # Styling
├── README.md        # This file
└── .gitignore       # Git ignore rules
```

## Technical Details

### Technologies Used
- **HTML5**: Semantic structure
- **CSS3**: Responsive design with gradients
- **JavaScript**: Pure vanilla JS (no dependencies except export libraries)
- **html2pdf.js**: PDF export (via CDN)

### Data Processing
- Parses JSON without server
- All processing happens in browser (no data sent anywhere)
- localStorage for remembering user preferences

### Performance
- Handles large expense lists efficiently
- Responsive table with horizontal scroll on mobile
- Lazy loading of members dynamically

## Troubleshooting

### Google Takeout Download Issues
- **"No Google Pay data found"**: Google Pay group expenses are only available in specific regions. Try using Takeout again or check your account settings.
- **Export taking too long**: Google Takeout can take 24-48 hours for large datasets. Check your email for completion notification.
- **"Group_expenses.json not found"**: Make sure you extracted the ZIP file completely. Look in `Takeout/Google Pay/` folder.
- **Empty or incorrect data**: Try a fresh export from Takeout. Old exports may not include recent expenses.
- **Multiple ZIP files**: If you have multiple Takeout exports, use the most recent one.

### File Upload Issues
- **"Invalid file format"**: Make sure you selected the `Group_expenses.json` file, not a folder
- **File not loading**: Check browser console (F12) for error details
- **Wrong file uploaded**: Confirm the file is from Takeout `Google Pay` folder, not another service

### Export Problems
- **PDF doesn't download**: Check browser pop-up blocker settings. Or try clearing browser cache.
- **PDF is blank**: Reload the page and try again. If still blank, try exporting a smaller date range first.
- **CSV opens incorrectly**: Try opening in Excel instead of default app. Some text editors don't format CSV properly.
- **Totals row missing**: Ensure you've applied filters and have data to display

### Missing Data
- **No groups appearing**: Verify your JSON has `Group_expenses` array. Download fresh data from Takeout.
- **Members not showing**: Ensure expense `items` array has `payer` field. Try a different group.
- **Groups have few members**: Some expenses may not include all group members. The app shows only members in each specific expense entry.
- **Date filters not working**: Check date format (YYYY-MM-DD). Try without filters first to verify data loads.

## Privacy & Security

✅ **Your data is safe!**
- All processing happens in your browser
- Files are NOT uploaded to any server
- No tracking or analytics
- No account required

## Tips & Tricks

1. **Bulk Analysis**: Export multiple groups to CSV and combine in Excel
2. **Date Tracking**: Use date filters to analyze monthly or yearly splits
3. **Closed Groups**: Filter closed groups to see completed splits separately
4. **Sharing Reports**: Generate PDFs to share expense summaries with groupmates

## Known Limitations

- Only supports JSON format from Google Takeout
- Large files (10,000+ expenses) may take a few seconds to process
- PDF export shows landscape orientation for better table visibility
- localStorage has ~5-10MB limit per domain

## Future Enhancements

- [ ] Summary statistics and charts
- [ ] Balance calculations (who owes whom)
- [ ] CSV import option
- [ ] Dark mode
- [ ] Multi-group comparison
- [ ] Payment tracking per member

## Contributing

Found a bug or have a feature request? 
- Open an Issue on GitHub
- Submit a Pull Request with improvements

## License

MIT License - Feel free to use this project for personal or commercial purposes.

## Support

- 📧 Email: [your-email]
- 🐛 Issues: [GitHub Issues]
- 💬 Discussions: [GitHub Discussions]

---

**Version**: 1.0.0  
**Last Updated**: April 2026

Happy analyzing! 🎉
