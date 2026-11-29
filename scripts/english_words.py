import glob
import re

dictionary = {
    line.strip().lower()
    for line in open("/usr/share/dict/american-english")
    if line.strip().isalpha()
}
used = {
    word
    for path in glob.glob("data/*_genes.csv")
    for line in open(path)
    for word in re.findall(r"[a-z]+", line.lower())
}
with open("data/english_words.txt", "w") as out:
    out.write("\n".join(sorted(dictionary & used)) + "\n")
