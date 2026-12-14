package main

import (
	"encoding/json"
	"fmt"
	"math"
	"os"

	"github.com/QuantumNous/new-api/pkg/billingexpr"
)

func main() {
	if len(os.Args) != 2 {
		panic("Usage: expressions task-prices.json")
	}
	raw, err := os.ReadFile(os.Args[1])
	if err != nil {
		panic(err)
	}
	var feed struct {
		Expr map[string]string `json:"billing_expr"`
	}
	if e := json.Unmarshal(raw, &feed); e != nil {
		panic(e)
	}
	n := 0
	if len(feed.Expr) == 0 {
		panic("empty expression list")
	}
	for name, expr := range feed.Expr {
		for _, tier := range []string{"1K", "2K", "4K", "8K", "unknown"} {
			for _, v := range []string{"480P", "720P", "1024P", "1080P", "4K", "unknown"} {
				for _, ref := range []bool{false, true} {
					for _, mode := range []string{"fast", "std", "pro"} {
						usage := map[string]any{
							"image_resolution": tier,
							"image_count":      1.0,
							"layered":          ref,
							"reference_images": 2.0,
							"quality":          "medium",
							"video_resolution": v,
							"video_tokens":     30000.0,
							"generation_mode":  mode,
							"requests":         1.0,
							"billable_seconds": 7.0,
							"output_seconds":   5.0,
							"input_seconds":    2.0,
							"reference_video":  ref,
							"with_audio":       ref,
						}
						cost, _, err := billingexpr.RunExprWithRequest(expr, billingexpr.TokenParams{}, billingexpr.RequestInput{Usage: usage})
						if err != nil || cost <= 0 || math.IsNaN(cost) || math.IsInf(cost, 0) {
							panic(fmt.Sprint(name, err, cost))
						}
						n++
					}
				}
			}
		}
	}
	fmt.Println("stock expression tests", len(feed.Expr), n)
}
