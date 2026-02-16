#!/usr/bin/env python3
"""
Simple statistics viewer for the key tracker data.
Run this to see your keypress statistics without any complex dashboard.
"""

import json
import sys
from datetime import datetime
from collections import defaultdict
import glob

def load_statistics(filename):
    """Load statistics from JSON file"""
    try:
        with open(filename, 'r') as f:
            return [json.loads(line) for line in f if line.strip()]
    except FileNotFoundError:
        print(f"❌ File {filename} not found")
        return []
    except Exception as e:
        print(f"❌ Error loading file: {e}")
        return []

def show_summary(batches):
    """Show summary statistics"""
    if not batches:
        print("📊 No statistics found")
        return
        
    print("\n" + "="*50)
    print("📊 KEYPRESS STATISTICS SUMMARY")
    print("="*50)
    
    # Calculate totals
    total_presses = sum(batch['total_presses'] for batch in batches)
    total_sessions = len(batches)
    
    # Aggregate character counts
    all_chars = defaultdict(int)
    for batch in batches:
        for char, count in batch['character_counts'].items():
            all_chars[char] += count
            
    avg_backspace = sum(batch['backspace_ratio'] for batch in batches) / len(batches)
    
    print(f"📈 Total keypresses: {total_presses:,}")
    print(f"🔢 Active sessions: {total_sessions}")
    print(f"🔄 Backspace rate: {avg_backspace:.1%}")
    print(f"🔤 Unique characters: {len(all_chars)}")
    
    # Top characters
    if all_chars:
        print("\n🏆 TOP 10 CHARACTERS:")
        top_chars = sorted(all_chars.items(), key=lambda x: x[1], reverse=True)[:10]
        for char, count in top_chars:
            percentage = (count / total_presses) * 100
            print(f"  '{char}': {count:,} ({percentage:.1f}%)")
            
    # Show time range
    first_batch = min(batch['batch_start'] for batch in batches)
    last_batch = max(batch['batch_end'] for batch in batches)
    print(f"\n📅 Time range: {first_batch} to {last_batch}")

def show_detailed_stats(batches):
    """Show detailed per-batch statistics"""
    if not batches:
        return
        
    print("\n" + "="*60)
    print("📋 DETAILED BATCH STATISTICS")
    print("="*60)
    
    for i, batch in enumerate(batches[-5:], 1):  # Show last 5 batches
        print(f"\n🕐 Batch {i}: {batch['batch_start']} to {batch['batch_end']}")
        print(f"   Total presses: {batch['total_presses']:,}")
        print(f"   Unique chars: {batch['unique_characters']}")
        print(f"   Backspace rate: {batch['backspace_ratio']:.1%}")
        
        # Show top 3 characters for this batch
        if batch['character_counts']:
            top_3 = sorted(batch['character_counts'].items(), 
                          key=lambda x: x[1], reverse=True)[:3]
            top_chars_str = ", ".join([f"'{k}':{v}" for k, v in top_3])
            print(f"   Top chars: {top_chars_str}")

def main():
    """Main function"""
    # Find statistics files
    stat_files = glob.glob("key_stats_*.json")
    
    if not stat_files:
        print("❌ No statistics files found. Run key_tracker.py first!")
        return
        
    # Show available files
    print("📁 Available statistics files:")
    for i, filename in enumerate(stat_files, 1):
        print(f"  {i}. {filename}")
        
    # Ask user to choose file or use latest
    if len(stat_files) > 1:
        choice = input(f"\nChoose file (1-{len(stat_files)}) or press Enter for latest: ").strip()
        if choice and choice.isdigit():
            filename = stat_files[int(choice) - 1]
        else:
            filename = sorted(stat_files)[-1]  # Latest file
    else:
        filename = stat_files[0]
        
    print(f"\n📊 Loading: {filename}")
    batches = load_statistics(filename)
    
    if not batches:
        return
        
    # Show menu
    while True:
        print("\n" + "="*30)
        print("📊 STATISTICS VIEWER")
        print("="*30)
        print("1. Show summary")
        print("2. Show detailed batch stats")
        print("3. Show both")
        print("4. Exit")
        
        choice = input("\nChoose option (1-4): ").strip()
        
        if choice == '1':
            show_summary(batches)
        elif choice == '2':
            show_detailed_stats(batches)
        elif choice == '3':
            show_summary(batches)
            show_detailed_stats(batches)
        elif choice == '4':
            print("👋 Goodbye!")
            break
        else:
            print("❌ Invalid choice")

if __name__ == "__main__":
    main()
