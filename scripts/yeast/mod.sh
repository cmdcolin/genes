#!/bin/bash
 sort -k3,3 -u data/yeast_genes.csv > yeast.csv && mv yeast.csv data/yeast_genes.csv
