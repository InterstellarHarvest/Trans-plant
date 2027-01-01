# Accessible PDFs: what was checked

Both PDFs are now tagged. This is not a claim of PDF/UA conformance, and no person has reviewed them with a screen reader.

| | Handbook | Complete manual |
|---|---|---|
| Pages | 17 | 52 |
| Language, title shown by the reader | English, yes | English, yes |
| Headings (never skipping a level) | 76 | 175 |
| Tables / cells that name their row or column heading | 16 / 151 | 38 / 279 |
| Lists / items | 2 / 4 | 9 / 38 |
| Pictures and diagrams, each described | 6 | 35, of which 29 diagrams |
| Links, each with its words and a description | 87 | 229 |
| Bookmarks | 76 | 126 |
| Words outside any tag | 0 | 0 |

- **Before:** the Handbook had the printer's tags only, with 87 links and 6 picture frames undescribed. The complete manual had no tags and no language.
- **Diagrams** are described by the same words as "This diagram in words" on the web page.
- **Reading order** was compared with the web manual page by page, heading, paragraph, table cell and caption in turn.
- **Independent check, veraPDF 1.30.4, PDF/UA-1 profile:** one rule is not met in each file, 5-1, the statement that the file is PDF/UA. It is left out on purpose.
- **Real reader, Firefox's PDF viewer:** its accessibility tree gives headings with levels, tables with column and row headings, and the diagram on page 24 as a figure with its description. Words broken over two lines are heard as two words.
- **Real reader, Apple's PDF engine:** every link and bookmark opens its page.

## Copying tables on a Mac
In Part 2 tables copy row by row. In the Handbook's two-column tables Apple's viewer copies the first column, then the second.
The order stored in the file is row by row, the tags say the same, and Firefox and MuPDF read it so. Apple's engine groups text by its place on
the page. That is a limit of the viewer, not a fault in the file.

## Remaining limits
- Not tested with VoiceOver, NVDA or JAWS by a person.
- The long description of a diagram is one spoken text, without steps to move through.
- In Firefox the labels inside a diagram can be read after its description.
