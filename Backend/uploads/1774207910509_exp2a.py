import pandas as pd
import matplotlib.pyplot as plt
from collections import Counter

# Load data
df = pd.read_csv("Untitled form.csv")

# ---------------- BLOOD GROUP ----------------
blood = df["Blood Group"]
blood_counts = blood.value_counts()

# Bar
plt.figure()
plt.bar(blood_counts.index, blood_counts.values)
plt.title("Blood Group - Bar Graph")
plt.xlabel("Blood Group")
plt.ylabel("Count")
plt.show()

# Pie
plt.figure()
plt.pie(blood_counts.values, labels=blood_counts.index, autopct="%1.1f%%")
plt.title("Blood Group - Pie Chart")
plt.show()

# Line
plt.figure()
plt.plot(blood_counts.index, blood_counts.values)
plt.title("Blood Group - Line Plot")
plt.xlabel("Blood Group")
plt.ylabel("Count")
plt.show()

# Scatter
plt.figure()
plt.scatter(blood_counts.index, blood_counts.values)
plt.title("Blood Group - Scatter Plot")
plt.xlabel("Blood Group")
plt.ylabel("Count")
plt.show()

# Histogram (convert categories to numbers)
plt.figure()
plt.hist(blood.map(blood_counts), bins=5)
plt.title("Blood Group - Histogram")
plt.show()


# ---------------- SKILLS ----------------
skills = df["Skill"]
skill_counts = skills.value_counts()

# Bar
plt.figure()
plt.bar(skill_counts.index, skill_counts.values)
plt.title("Skills - Bar Graph")
plt.xticks(rotation=45)
plt.show()

# Pie
plt.figure()
plt.pie(skill_counts.values, labels=skill_counts.index, autopct="%1.1f%%")
plt.title("Skills - Pie Chart")
plt.show()

# Line
plt.figure()
plt.plot(skill_counts.index, skill_counts.values)
plt.title("Skills - Line Plot")
plt.show()

# Scatter
plt.figure()
plt.scatter(skill_counts.index, skill_counts.values)
plt.title("Skills - Scatter Plot")
plt.show()

# Histogram
plt.figure()
plt.hist(skills.map(skill_counts), bins=5)
plt.title("Skills - Histogram")
plt.show()


# ---------------- HEIGHT ----------------
height = df["Height"]

# Bar (index vs height)
plt.figure()
plt.bar(range(len(height)), height)
plt.title("Height - Bar Graph")
plt.xlabel("Student")
plt.ylabel("Height")
plt.show()

# Pie (not logical but for operation)
plt.figure()
plt.pie(height[:10])  # only first 10 to avoid mess
plt.title("Height - Pie Chart")
plt.show()

# Line
plt.figure()
plt.plot(height)
plt.title("Height - Line Plot")
plt.xlabel("Student")
plt.ylabel("Height")
plt.show()

# Scatter
plt.figure()
plt.scatter(range(len(height)), height)
plt.title("Height - Scatter Plot")
plt.xlabel("Student")
plt.ylabel("Height")
plt.show()

# Histogram
plt.figure()
plt.hist(height, bins=10)
plt.title("Height - Histogram")
plt.xlabel("Height")
plt.ylabel("Frequency")
plt.show()

